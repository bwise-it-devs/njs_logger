// transports/tcp-transport.js

import Transport from 'winston-transport';
import net from 'net';

export default class TcpTransport extends Transport {
    constructor(opts) {
        super(opts);
        this.host = opts.host || 'localhost';
        this.port = opts.port || 5000;
        this.buffer = [];
        this.connected = false;
        this.connect();
    }
    
    connect() {
        this.client = new net.Socket();
        
        this.client.connect(this.port, this.host, () => {
            this.connected = true;
            this.buffer.forEach(msg => this.client.write(msg));
            this.buffer = [];
        });
        
        this.client.on('error', (err) => {
            this.connected = false;
            console.error('TCP logger error:', err.message);
        });
        
        this.client.on('close', () => {
            this.connected = false;
            setTimeout(() => this.connect(), 3000); // retry
        });
    }
    
    log(info, callback) {
        setImmediate(() => this.emit('logged', info));
        
        const splat = info[Symbol.for('splat')]?.[0] || {};
        
        const payload = {
            '@timestamp': info.timestamp || new Date().toISOString(),
            log: { level: info.level },
            message: info.message,
            application: process.env.APP_NAME || 'unknown-app',
            environment: process.env.APP_ENV || 'development',
            ...splat
        };
        
        const message = JSON.stringify(payload) + '\n';
        
        if (this.connected) {
            this.client.write(message);
        } else {
            this.buffer.push(message);
        }
        
        callback();
    }
}
