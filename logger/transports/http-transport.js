// transports/http-transport.js
import Transport from 'winston-transport';
import axios from 'axios';

class HttpTransport extends Transport {
    constructor(opts) {
        super(opts);
        this.endpoint = opts.endpoint;
        this.headers = opts.headers || {};
    }
    
    async log(info, callback) {
        setImmediate(() => this.emit('logged', info));
        
        try {
            const splat = info[Symbol.for('splat')]?.[0] || {};
            const payload = {
                message: info.message,
                '@timestamp': info.timestamp || new Date().toISOString(),
                log: { level: info.level },
                application: process.env.APP_NAME || 'unknown-app',
                environment: process.env.APP_ENV || 'development',
                ...splat
            };
            
            const res = await axios.post(this.endpoint, payload, {
                headers: this.headers
            });
            
            console.log(`[HTTP TRANSPORT] POST success`, res.status);
        } catch (error) {
            console.error(`[HTTP TRANSPORT] POST failed`, error.message);
        }
        
        callback();
    }
    
}

export default HttpTransport;
