require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const session  = require('express-session');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
const { sequelize } = require('./models');

const authRoutes     = require('./routes/authRoutes');
const stockInRoutes  = require('./routes/stockInRoutes');
const stockOutRoutes = require('./routes/stockOutRoutes');

const app  = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Session ──────────────────────────────────────────────────
const sessionStore = new SequelizeStore({ db: sequelize, checkExpirationInterval: 15 * 60 * 1000, expiration: 24 * 60 * 60 * 1000 });

app.use(session({
  secret: process.env.SESSION_SECRET || 'sms_secret',
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000,
  },
}));

sessionStore.sync();

// ─── Routes ───────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/stockin',  stockInRoutes);
app.use('/api/stockout', stockOutRoutes);

app.get('/', (_, res) => res.json({ message: 'SMS API running – DAB Enterprise LTD' }));

// ─── Start ────────────────────────────────────────────────────
sequelize.authenticate()
  .then(() => {
    console.log('✅  DB connected');
    return sequelize.sync({ alter: false });
  })
  .then(() => app.listen(PORT, () => console.log(`🚀  Server running on http://localhost:${PORT}`)))
  .catch(err => { console.error('❌  DB connection failed:', err); process.exit(1); });
