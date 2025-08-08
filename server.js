// server.js
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const uri = "mongodb+srv://listenkm:bt8527pw@cluster0.h93fn3g.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

mongoose.connect(uri)
    .then(() => console.log('Connected to MongoDB Atlas...'))
    .catch(err => console.error('Could not connect to MongoDB Atlas...', err));

const bookingSchema = new mongoose.Schema({
    packageName: String,
    clientName: String,
    contactNumber: String, // เพิ่ม field สำหรับเบอร์ติดต่อ
    shootDate: String,
    shootTime: String,
    location: String,
    price: Number
});
const Booking = mongoose.model('Booking', bookingSchema);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname)));

app.post('/submit_booking', async (req, res) => {
    try {
        const priceMap = {
            'Bronze': 2000,
            'Silver': 3000,
            'Gold': 5000,
            'Platinum': 15000,
            'Custom' : 3000,
        };
        const bookingData = {
            ...req.body,
            price: priceMap[req.body.packageName]
        };
        const booking = new Booking(bookingData);
        await booking.save();
        res.status(201).send('Booking submitted successfully');
    } catch (error) {
        res.status(400).send(error);
    }
});

app.get('/api/bookings', async (req, res) => {
    try {
        const bookings = await Booking.find();
        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).send(error);
    }
});

app.get('/api/bookings/:id', async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) {
            return res.status(404).send();
        }
        res.status(200).json(booking);
    } catch (error) {
        res.status(500).send(error);
    }
});

// *** เพิ่ม Endpoint สำหรับลบข้อมูล ***
app.delete('/api/bookings/:id', async (req, res) => {
    try {
        const booking = await Booking.findByIdAndDelete(req.params.id);
        if (!booking) {
            return res.status(404).send();
        }
        res.status(200).send('Booking deleted successfully');
    } catch (error) {
        res.status(500).send(error);
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});