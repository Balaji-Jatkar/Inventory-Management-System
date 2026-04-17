const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const mysql = require('mysql2');
const app = express();


const session = require('express-session');

app.use(session({
  secret: "inventory-secret",
  resave: false,
  saveUninitialized: false
}));

const USERNAME = "businessman"; 
const PASSWORD = "1234";        



app.set('view engine', 'ejs');
app.use(expressLayouts);
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());



const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',           
  password: 'Mysql@6834',          
  database: 'inventory_db'
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err);
    return;
  }
  console.log('Connected to MySQL Database');
});




app.get('/login', (req, res) => {
   res.render('login', { layout: false });
  
});


app.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (username === USERNAME && password === PASSWORD) {
    req.session.authenticated = true;
    return res.redirect('/');
  }
 return res.render('login', { layout: false });

});

app.get('/', (req, res) => {
  if (!req.session.authenticated) return res.redirect('/login');

  const sql = 'SELECT * FROM orders ORDER BY id DESC';
  db.query(sql, (err, orders) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Database error');
    }
    res.render('orders', { orders, activeMenu: 'orders' });
  });
});


app.post('/add-order', (req, res) => {

  if (!req.session.authenticated) return res.redirect('/login');

  const { customer, sales, cca, items } = req.body;
  const date = new Date().toLocaleDateString('en-US');
  const status = 'Pending';
  
  const sql = 'INSERT INTO orders (date, customer, sales, cca, items, status) VALUES (?, ?, ?, ?, ?, ?)';
  db.query(sql, [date, customer, sales, cca, items, status], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Error adding order');
    }
    console.log('Order added with ID:', result.insertId);
    res.redirect('/');
  });
});


app.post('/delete-order/:id', (req, res) => {

  if (!req.session.authenticated) return res.redirect('/login');

  const sql = 'DELETE FROM orders WHERE id = ?';
  db.query(sql, [req.params.id], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Error deleting order');
    }
    res.redirect('/');
  });
});


app.post('/update-status/:id', (req, res) => {
  if (!req.session.authenticated) return res.status(401).json({ error: 'Unauthorized' });
  
  const { status } = req.body;
  const sql = 'UPDATE orders SET status = ? WHERE id = ?';
  db.query(sql, [status, req.params.id], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Error updating status' });
    }
    res.json({ success: true });
  });
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});