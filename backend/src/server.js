import app from './app.js';

app.listen(process.env.PORT || 3000, () => {
    console.log('['+new Date().toISOString()+']',"Server is running on port 3000");
});