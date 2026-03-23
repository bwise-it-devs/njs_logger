import logger from '../dist/index.js';

const appName = process.env.APP_NAME || 'docker-log-smoke';
const env = process.env.APP_ENV || 'docker-test';

logger.info('Smoke test boot', { appName, env, pid: process.pid });
logger.warn('Sample warning', { feature: 'docker-stdout' });
logger.error('Sample error', new Error('Intentional test error'));

let counter = 0;
const intervalMs = Number(process.env.LOG_INTERVAL_MS || 2000);
const maxMessages = Number(process.env.LOG_MESSAGES || 25);

const timer = setInterval(() => {
    counter += 1;

    logger.info('Heartbeat log', {
        counter,
        now: new Date().toISOString(),
        random: Math.floor(Math.random() * 1000)
    });

    if (counter % 5 === 0) {
        logger.warn('Periodic warning', { counter, threshold: 5 });
    }

    if (counter >= maxMessages) {
        clearInterval(timer);
        logger.info('Smoke test completed', { totalMessages: counter });
        setTimeout(() => process.exit(0), 200);
    }
}, intervalMs);
