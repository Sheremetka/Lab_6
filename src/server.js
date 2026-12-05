require('dotenv').config({ quiet: true });

const fs = require('fs');
const path = require('path');
const express = require('express');
const YAML = require('yaml');
const swaggerUi = require('swagger-ui-express');

const healthRouter = require('./routes/health');
const linksRouter = require('./routes/links');
const redirectRouter = require('./routes/redirect');
const { logger, notFound, errorHandler } = require('./middleware');

const spec = YAML.parse(
  fs.readFileSync(path.join(__dirname, '..', 'openapi.yaml'), 'utf8'),
);

const app = express();
app.disable('x-powered-by');

app.use(logger);
app.use(express.json({ limit: '10kb' }));

app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));
app.use('/api/links', linksRouter);
app.use('/api/health', healthRouter);
app.use('/', redirectRouter);

app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.APP_PORT) || 8080;
app.listen(port, () => {
  console.log(`Сервер працює: ${process.env.PUBLIC_BASE_URL}`);
  console.log(`Документація: ${process.env.PUBLIC_BASE_URL}/docs`);
});