const video = document.getElementById('video');
const emotionText = document.getElementById('current-emotion');
const spotifyWrapper = document.getElementById('spotify-wrapper');
const spotifyPlayer = document.getElementById('spotify-player');
const countdownEl = document.getElementById('countdown');

// SOSTITUISCI CON I TUOI LINK /embed/
const canzoni = [
    { emozione_chiave: "surprised", spotify_url: "https://open.spotify.com/playlist/53Sb3EYC6jJs0m5jCOnMjL?si=a96edbea291c49a1" },
    { emozione_chiave: "fearful", spotify_url: "https://open.spotify.com/playlist/1x3ecNbgq58xxJceJLy99X?si=b349872d114b4dd7" },
    { emozione_chiave: "angry", spotify_url: "https://open.spotify.com/playlist/62WZTSmq6hrBH3QD6f5DBW?si=6bd04120c3e7451b" },
    { emozione_chiave: "disgusted", spotify_url: "https://open.spotify.com/playlist/4oE87x3qTVPVbljOV3ZNzT?si=ef116675827c4a79" },
    { emozione_chiave: "sad", spotify_url: "https://open.spotify.com/playlist/0u4ZELabUhB1GvcIv9DGQo?si=e668d44c5b3a4ead" },
    { emozione_chiave: "happy", spotify_url: "https://open.spotify.com/playlist/3lrAgShopmVkJ4zzgQ9Eot?si=bb558f51a6c340fb" }
];

// 1. CARICAMENTO MODELLI IA E AVVIO IMMEDIATO
async function startApp() {
    try {
        emotionText.innerText = "CARICAMENTO MODELLI IA...";
        await faceapi.nets.tinyFaceDetector.loadFromUri('./models');
        await faceapi.nets.faceExpressionNet.loadFromUri('./models');
        
        // NIENTE CLIC, AVVIA LA WEBCAM DIRETTAMENTE
        startVideo();

    } catch (err) {
        console.error(err);
        emotionText.innerText = "ERRORE: CONTROLLA LA CARTELLA 'MODELS'";
    }
}

// 2. ACCENSIONE WEBCAM
function startVideo() {
    emotionText.innerText = "ACCENSIONE WEBCAM...";
    navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "user" }
    })
    .then(stream => {
        video.srcObject = stream;
        emotionText.innerText = "ANALISI IN CORSO...";
    })
    .catch(err => {
        console.error("Errore webcam:", err);
        emotionText.innerText = "ERRORE WEBCAM: CONSENTI L'ACCESSO";
    });
}

// 3. TIMER SINGOLO (5 SECONDI)
video.addEventListener('play', () => {
    let tempoRimanente = 5;

    let intervalloTimer = setInterval(() => {
        if (tempoRimanente > 0) {
            countdownEl.innerText = tempoRimanente;
            tempoRimanente--;
        } else {
            // Arrivato a 0: ferma il timer, cancella il numero e fa l'analisi
            countdownEl.innerText = ""; 
            clearInterval(intervalloTimer); 
            analizzaESputaRisultato();
        }
    }, 1000);
});

// 4. ANALISI E MOSTRA PLAYLIST
async function analizzaESputaRisultato() {
    const detection = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions()).withFaceExpressions();

    let finale = 'angry'; 

    if (detection) {
        const espressioni = detection.expressions;
        let scorePiuAlto = 0;
        for (const espressione in espressioni) {
            if (espressione !== 'neutral' && espressioni[espressione] > scorePiuAlto) {
                scorePiuAlto = espressioni[espressione];
                finale = espressione;
            }
        }
        if (scorePiuAlto < 0.25) finale = 'angry';
    }

    const traduttore = {
        happy: 'FELICITÀ', sad: 'TRISTEZZA', angry: 'RABBIA',
        fearful: 'PAURA', disgusted: 'DISGUSTO', surprised: 'SORPRESA'
    };

    const playlist = canzoni.find(c => c.emozione_chiave === finale);
    
    if (playlist) {
        // Mostra Spotify e testo emozione
        spotifyPlayer.src = playlist.spotify_url;
        spotifyWrapper.style.display = 'block';
        emotionText.innerText = `MI TRASMETTI: ${traduttore[finale]}`;
    }
}

// Avvia tutto il sistema subito
startApp();