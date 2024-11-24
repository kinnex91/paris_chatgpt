require('dotenv').config();
const express = require('express');
const axios = require('axios');

const app = express();
const PORT = 15006;

// Middleware pour analyser les requêtes JSON
app.use(express.json());

// Route pour obtenir les cotes d'un match
app.post('/api/odds', async (req, res) => {
    console.log("#request received")
  const { teamA, teamB, tournament, matchDate } = req.body;

  if (!teamA || !teamB || !tournament || !matchDate) {
    return res.status(400).json({
      error: 'Missing required parameters: teamA, teamB, tournament, matchDate',
    });
  }

  const api_key_championnat = "soccer_france_ligue_one";
  
  try {
    // Construire l'URL pour The Odds API
    const API_URL = `https://api.the-odds-api.com/v4/sports/tennis/odds`;
    const API_KEY = process.env.ODDS_API_KEY;

    const response = await axios.get(API_URL, {
      params: {
        apiKey: API_KEY,
        regions: 'eu', // Région : Europe
        markets: 'h2h', // Type de marché : Head-to-head
        dateFormat: 'iso', // Format de la date : ISO
      },
    });

    // Filtrer les données pour le match spécifique
    const odds = response.data.find((match) => {
      return (
        match.teams.includes(teamA) &&
        match.teams.includes(teamB) &&
        new Date(match.commence_time).toISOString().startsWith(matchDate)
      );
    });

    if (!odds) {
      return res.status(404).json({ error: 'No odds found for the specified match.' });
    }

    // Formater la réponse
    const formattedOdds = {
      siteName: odds.bookmakers[0].title,
      data: {
        dateMatch: odds.commence_time,
        equipeA: teamA,
        quotationTeamA: odds.bookmakers[0].markets[0].outcomes.find(
          (outcome) => outcome.name === teamA
        ).price,
        equipeB: teamB,
        quotationTeamB: odds.bookmakers[0].markets[0].outcomes.find(
          (outcome) => outcome.name === teamB
        ).price,
      },
    };

    res.json(formattedOdds);
  } catch (error) {
    console.error('Error fetching odds:', error.message);
    res.status(500).json({ error: 'Failed to fetch odds from The Odds API.' });
  }
});

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
