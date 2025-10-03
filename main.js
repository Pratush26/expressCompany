const express = require('express')
const mongoose = require('mongoose')
const path = require('path')
const app = express()

mongoose.connect("mongodb://127.0.0.1:27017/companyDB", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("Failed to connect:", err));

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  image: String,
  createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model('User', userSchema);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(express.static(path.join(__dirname, 'public')))

app.get('/',(req, res)=>{
  res.render('home');
});
app.get('/form',(req, res)=>{
  res.render('form');
});
app.get('/log',(req, res)=>{
  res.render('login');
});
app.get('/edit/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).send('User not found!');
    }

    res.render('edit', { user });
  } catch (err) {
    console.error('Error loading user data:', err);
    res.status(500).send('Something went wrong!');
  }
});
app.get('/list', async (req, res) => {
  try {
      const searchQuery = req.query.search || ''; // Get search query from the URL (if any)
      
      // Search by name (case insensitive) or show all users if no search
      const users = await User.find({
          name: { $regex: searchQuery, $options: 'i' }
      });

      res.render('list', { users, searchQuery }); // Pass users & searchQuery to EJS
  } catch (err) {
      console.error('Error fetching users:', err);
      res.status(500).send('Failed to load users');
  }
});


// app.get('/list', async (req, res) => {
//     try {
//         const users = await User.find(); // Fetch all users from the database
//         res.render('list', { users }); // Pass users data to list.ejs
//     } catch (err) {
//         console.error('Error fetching users:', err);
//         res.status(500).send('Failed to load users');
//     }
// });
app.post('/create', async (req, res) => {
  const { name, email, password, image } = req.body;

  try {
      const newUser = new User({ name, email, password, image });
      await newUser.save();
      console.log('New user created:', newUser);
      res.redirect('/list');  // Redirect to the list page after account creation
  } catch (err) {
      console.error('Error creating user:', err);
      res.status(500).send('Something went wrong!');
  }
});
app.post('/delete/:id', async (req, res) => {
  const userId = req.params.id;

  try {
      await User.findByIdAndDelete(userId);
      console.log(`User with ID ${userId} deleted successfully`);
      res.redirect('/list'); // Redirect back to the user list
  } catch (err) {
      console.error('Error deleting user:', err);
      res.status(500).send('Failed to delete user');
  }
});
app.post('/update/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, password, image } = req.body;

  try {
    await User.findByIdAndUpdate(id, { name, email, password, image });
    console.log(`User ${id} updated successfully`);
    res.redirect('/list');
  } catch (err) {
    console.error('Error updating user:', err);
    res.status(500).send('Something went wrong!');
  }
});

app.listen(3000);