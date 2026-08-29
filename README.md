# Joke Generator

A fun and interactive random joke generator that fetches jokes from a public API. Built with Python Flask backend and a responsive HTML/CSS/JavaScript frontend.

## Features

- 🎭 Fetch random jokes from the JokeAPI
- 🎯 Multiple joke types (general, programming, knock-knock)
- 🎨 Clean and responsive UI
- ⚡ Fast API responses
- 🔄 Share jokes easily
- 📱 Mobile-friendly design

## Tech Stack

- **Backend:** Python 3.8+, Flask
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **API:** [JokeAPI](https://jokeapi.dev/)

## Installation

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)

### Setup

1. Clone the repository:
```bash
git clone https://github.com/Bikas28/joke-generator.git
cd joke-generator
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

## Usage

### Running the Application

```bash
python app.py
```

The application will start on `http://localhost:5000`

### Getting a Joke

1. Open your browser and navigate to `http://localhost:5000`
2. Click the "Get Joke" button to fetch a random joke
3. Select your preferred joke category using the dropdown (optional)
4. Click "Share" to copy the joke to your clipboard

## API Endpoints

### GET `/`
Serves the main HTML page with the joke generator interface.

### GET `/api/joke`
Fetches a random joke.

**Query Parameters:**
- `category` (optional): Type of joke - `general`, `programming`, `knock-knock`. Default: random from all.

**Response:**
```json
{
  "success": true,
  "joke": "Why did the programmer quit his job? Because he didn't get arrays.",
  "type": "single",
  "category": "programming"
}
```

## Project Structure

```
joke-generator/
├── app.py                 # Flask application and API endpoints
├── requirements.txt       # Python dependencies
├── static/
│   ├── css/
│   │   └── style.css     # Styling
│   └── js/
│       └── script.js     # Frontend logic
├── templates/
│   └── index.html        # Main HTML template
└── README.md             # This file
```

## Configuration

You can customize the application by modifying:
- **API Timeout:** Change `TIMEOUT` in `app.py`
- **Default Category:** Update `DEFAULT_CATEGORY` in `app.py`
- **UI Styling:** Edit `static/css/style.css`

## Error Handling

- The app gracefully handles API failures and network errors
- If the API is unavailable, a fallback joke is displayed
- Invalid category requests are handled with appropriate error messages

## Testing

To test the API endpoint directly:

```bash
# Get a random joke
curl http://localhost:5000/api/joke

# Get a programming joke
curl http://localhost:5000/api/joke?category=programming

# Get a general joke
curl http://localhost:5000/api/joke?category=general
```

## Supported Joke Categories

- **general** - General humor
- **programming** - Programming and tech jokes
- **knock-knock** - Knock-knock jokes

## Deployment

### Deploy to Heroku

1. Install Heroku CLI
2. Create a `Procfile`:
```
web: python app.py
```
3. Push to Heroku:
```bash
heroku create your-app-name
git push heroku main
```

### Deploy to other platforms

The app is compatible with any platform that supports Python/Flask (PythonAnywhere, AWS, DigitalOcean, etc.)

## Troubleshooting

**Issue: "Connection refused" error**
- Make sure the Flask app is running
- Check that port 5000 is not in use

**Issue: No jokes are displaying**
- Verify your internet connection
- Check JokeAPI status at https://jokeapi.dev/

**Issue: Category filter not working**
- Ensure the category name is spelled correctly
- Use lowercase: `general`, `programming`, `knock-knock`

## Future Enhancements

- [ ] Add joke history/favorites
- [ ] Dark mode toggle
- [ ] Rate jokes (like/dislike)
- [ ] Multi-language support
- [ ] Database to store favorite jokes
- [ ] Social media sharing integration
- [ ] Advanced filtering options

## License

MIT License - feel free to use this project for any purpose.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Author

Created by [Bikas28](https://github.com/Bikas28)

## Acknowledgments

- Jokes provided by [JokeAPI](https://jokeapi.dev/)
- Thanks to all contributors and users!
