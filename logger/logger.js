import winston from 'winston';
import { join } from 'path';
import dotenv from 'dotenv';
import TcpTransport from './transports/tcp-transport.js';
import HttpTransport from './transports/http-transport.js';

dotenv.config();

const projectRoot = process.cwd();
const logsDir = join(projectRoot, 'logs');

const app = process.env.APP_NAME || 'unknown-app';
const environment = process.env.APP_ENV || 'development';
const standardOutput =
    (process.env.STANDARD_OUTPUT || 'standard').toLowerCase() === 'json'
        ? 'json'
        : 'standard';

// by default is active
const sendLogsToElk = process.env.LOGGER_SEND_TO_ELK ? process.env.LOGGER_SEND_TO_ELK === 'true' : true; 


// === FORMAT CONSOLE (pulito e leggibile) ===
const consoleFormat = winston.format.combine(
    winston.format.colorize({ all: true }),
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.printf(({ timestamp, level, message }) => {
        return `${timestamp} [${level}]: ${message}`;
    })
);

// === FORMAT JSON (completo per file / fallback) ===
const jsonFormat = winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format((info) => {
        const dynamicMeta = info[Symbol.for('splat')]?.[0] || {};
        const levelValue = info.level || info[Symbol.for('level')] || 'info';
        const {
            timestamp,
            app: incomingApp,
            ...rest
        } = {
            ...info,
            ...dynamicMeta
        };

        return {
            ...rest,
            '@timestamp': timestamp,
            log: { level: levelValue },
            application: incomingApp || app,
            environment
        };
    })(),
    winston.format((info) => {
        delete info.level;
        return info;
    })(),
    winston.format.json()
);

const standardConsoleFormat = standardOutput === 'json' ? jsonFormat : consoleFormat;

// === TRANSPORTS ===
const transports = [
    new winston.transports.File({
        filename: join(logsDir, 'logs', 'error.log'),
        level: 'error',
        maxsize: 20 * 1024 * 1024,
        maxFiles: 5,
        format: jsonFormat
    }),
    new winston.transports.File({
        filename: join(logsDir, 'logs', 'combined.log'),
        maxsize: 20 * 1024 * 1024,
        maxFiles: 5,
        format: jsonFormat
    }),
    new winston.transports.Console({
        format: standardConsoleFormat
    })
];

// send to elk?
if (sendLogsToElk) {
    const transportType = process.env.LOGGER_TRANSPORT_TYPE;
    const minLoggerLevel = process.env.LOGGER_SEND_TO_ELK_MIN_LEVEL || 'error';
    
    if (transportType === 'tcp') {
        transports.push(new TcpTransport({
            host: process.env.TCP_LOGGER_HOST || 'localhost',
            port: process.env.TCP_LOGGER_PORT || 5000,
            level: minLoggerLevel
        }));
    } else if (transportType === 'http') {
        transports.push(new HttpTransport({
            endpoint: process.env.HTTP_LOGGER_ENDPOINT || 'http://localhost:8080',
            headers: {
                'Authorization': `Bearer ${process.env.HTTP_LOGGER_TOKEN || ''}`
            },
            level: minLoggerLevel
        }));
    }
}

const logger = winston.createLogger({
    level: process.env.LOGGER_MIN_LEVEL || 'info',
    format: jsonFormat,
    transports
});


function formatArgs(args) {
    return args.map(a => {
        if (typeof a === 'string') return a;
        if (a instanceof Error) return a.stack || a.message;
        try {
            return JSON.stringify(a);
        } catch {
            return String(a);
        }
    }).join(' ');
}

// Avvolgiamo i metodi di winston per supportare più argomenti
['error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly'].forEach(level => {
    const orig = logger[level].bind(logger);
    logger[level] = (...args) => {
        if (args.length === 0) return;
        const message = formatArgs(args);
        return orig(message);
    };
});


export default logger;