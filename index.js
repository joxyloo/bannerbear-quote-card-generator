// Import required modules
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Bannerbear } = require('bannerbear');

const app = express();
app.use(cors());
app.use(express.json());

const bb = new Bannerbear(process.env.BB_API_KEY);
const TEMPLATE_ID = process.env.BB_TEMPLATE_ID;

// POST endpoint to generate a quote card
app.post('/generate-quote-card', async (req, res) => {
  const { quoteText, quoteSource } = req.body;

  // Validate that we received the required fields
  if (!quoteText) {
    return res.status(400).json({ error: 'quoteText is required' });
  }

  try {
    // Request image generation from Bannerbear (synchronous mode)
    const image = await bb.create_image(
      TEMPLATE_ID,
      {
        modifications: [
          {
            name: 'quote',      // Must match your template layer name
            text: quoteText,
          },
        ],
      },
      true  // true = wait for the image to be fully rendered before returning
    );

    // Return the generated image URL to the client
    res.json({ imageUrl: image.image_url });

  } catch (error) {
    console.error('Bannerbear error:', error);
    res.status(500).json({ error: 'Failed to generate quote card' });
  }
});

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});