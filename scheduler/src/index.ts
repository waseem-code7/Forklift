import express, {Express} from 'express';
import path from 'path';
import fs from "node:fs"
import MultiDatabaseService from "./repositories/init.db";
import cookieParser from 'cookie-parser';

const app: Express = express();

app.use(cookieParser());
app.use(express.json());

const PORT = process.env.PORT || 7005;

const routerDir = path.join(__dirname, 'controller', 'routers');

fs.readdirSync(routerDir).forEach(file => {
    if (file.endsWith('.router.js') || file.endsWith('.router.ts')) {
        const router = require(path.join(routerDir, file));
        app.use(router.default);
    }
})

function startServer() {
    try {
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        })
    }
    catch (error) {
        console.error('Error starting server:', error);
        process.exit(1);
    }
}

(async () => {
    try {
        const db = MultiDatabaseService.getInstance();
        db.InitializePools();
        console.log('Database pools initialized successfully');
        startServer();
    } catch (error) {
        console.error('Error initializing database pools:', error);
        process.exit(1);
    }
})();



