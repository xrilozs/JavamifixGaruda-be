const esimRoutes = require('./routes/esim')
const orderRoutes = require('./routes/order')

const morgan      = require('morgan')
const express     = require('express')
const path        = require('path')
const helmet      = require('helmet')
const cors        = require('cors')
const rateLimit   = require('express-rate-limit')
const sequelize   = require('./sequelize')

const dotenv      = require('dotenv')
dotenv.config({path: path.resolve(__dirname, `.env.${process.env.NODE_ENV}`) })
//init app
const app = express()
//rate limiter
const limiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 1000 // limit each IP to 100 requests per windowMs
});
app.use(limiter);
//security
app.use(helmet());
app.use(cors());
//logginh
app.use(morgan('dev'))
//body parser
app.use(express.json())
//Routing
app.use(esimRoutes)
app.use(orderRoutes)
//error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
      status: 'error',
      message: 'Something went wrong!'
    });
});
//ping
app.get("/", function(req, res){
    res.send(JSON.stringify({
        message: "Ping"
    }))
})
//start server
const PORT = process.env.PORT || 3000;
sequelize.authenticate()
    .then(() => {
        console.log('Database connection established successfully.');
        // Start server only after DB connection is established
        app.listen(PORT, () => {
            console.log(`Express server running in port ${PORT}!`);
        });
    })
    .catch(err => {
        console.error('Unable to connect to the database:', err);
        process.exit(1); // Exit if can't connect to DB
    });
