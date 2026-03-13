import app from './app';

const port = 5001; 
app.listen(port, () => {
  console.log(` Backend server running on port ${port}`);
  console.log(` API available at http://localhost:${port}/api`);
});