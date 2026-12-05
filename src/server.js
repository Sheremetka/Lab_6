require('dotenv').config({ quiet: true });

const express = require('express');
const healthRouter = require('./routes/health');

const app = express();
app.disable('x-powered-by');

app.use('/api/health', healthRouter);

const port = Number(process.env.APP_PORT) || 8080;
app.listen(port, () => {
  console.log(`Сервер працює: ${process.env.PUBLIC_BASE_URL}`);
});