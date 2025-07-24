const generateBtn = document.getElementById('generate-btn');
const promptInput = document.getElementById('prompt-input');
const loadingIndicator = document.getElementById('loading-indicator');
const loadingStatus = document.getElementById('loading-status');
const playerContainer = document.getElementById('player-container');
const stage = document.getElementById('stage');
const errorMessage = document.getElementById('error-message');
const videoPlayer = document.getElementById('video-player');
const postGenerationActions = document.getElementById('post-generation-actions');
const replayBtn = document.getElementById('replay-btn');
const downloadBtn = document.getElementById('download-btn');

// --- New elements for gallery and view switching ---
const showGeneratorBtn = document.getElementById('show-generator-btn');
const showGalleryBtn = document.getElementById('show-gallery-btn');
const generatorView = document.getElementById('generator-view');
const galleryView = document.getElementById('gallery-view');
const galleryGrid = document.getElementById('gallery-grid');
const playerSection = document.getElementById('player-section');

// Websim Socket for database
const room = new WebsimSocket();

// Advanced Options UI
const toggleOptionsBtn = document.getElementById('toggle-options-btn');
const optionsPanel = document.getElementById('options-panel');
const charCountInput = document.getElementById('char-count-input');
const characterSettings = document.getElementById('character-settings');

const AVAILABLE_VOICES = [
    { id: "pNInz6obpgDQGcFmaJgB", name: "Adam" }, { id: "Xb7hH8MSUJpSbSDYk0k2", name: "Alice" },
    { id: "ErXwobaYiN019PkySvjV", name: "Antoni" }, { id: "VR6AewLTigWG4xSOukaG", name: "Arnold" },
    { id: "nPczCjzI2devNBz1zQrb", name: "Brian" }, { id: "N2lVS1w4EtoT3dr4eOWO", name: "Callum" },
    { id: "IKne3meq5aSn9XLyUdCD", name: "Charlie" }, { id: "XB0fDUnXU5powFXDhCwa", name: "Charlotte" },
    { id: "iP95p4xoKVk53GoZ742B", name: "Chris" }, { id: "2EiwWnXFnvU5JabPnv8n", name: "Clyde" },
    { id: "onwK4e9ZLuTAKqWW03F9", name: "Daniel" }, { id: "CYw3kZ02Hs0563khs1Fj", name: "Dave" },
    { id: "AZnzlk1XvdvUeBnXmlld", name: "Domi" }, { id: "ThT5KcBeYPX3keUQqHPh", name: "Dorothy" },
    { id: "29vD33N1CtxCmqQRPOHJ", name: "Drew" }, { id: "g5CIjZEefAph4nQFvHAz", name: "Ethan" },
    { id: "D38z5RcWu1voky8WS1ja", name: "Fin" }, { id: "jsCqWAovK2LkecY7zXl4", name: "Freya" },
    { id: "JBFqnCBsd6RMkjVDRZzb", name: "George" }, { id: "zcAOhNBS3c14rBihAFp1", name: "Giovanni" },
    { id: "jBpfuIE2acCO8z3wKNLl", name: "Gigi" }, { id: "z9fAnlkpzviPz146aGWa", name: "Glinda" },
    { id: "oWAxZDx7w5VEj9dCyTzz", name: "Grace" }, { id: "SOYHLrjzK2X1ezoPC6cr", name: "Harry" },
    { id: "ZQe5CZNOzWyzPSCn5a3c", name: "James" }, { id: "bVMeCyTHy58xNoL34h3p", name: "Jeremy" },
    { id: "t0jbNlBVZ17f02VDIeMI", name: "Jessie" }, { id: "Zlb1dXrM653N07WRdFW3", name: "Joseph" },
    { id: "TxGEqnHWrfWFTfGW9XjX", name: "Josh" }, { id: "TX3LPaxmHKxFdv7VOQHJ", name: "Liam" },
    { id: "pFZP5JQG7iQjIQuC4Bku", name: "Lily" }, { id: "XrExE9yKIg1WjnnlVkGX", name: "Matilda" },
    { id: "flq6f7yk4E4fJM5XTYuZ", name: "Michael" }, { id: "zrHiDhphv9ZnVXBqCLjz", name: "Mimi" },
    { id: "piTKgcLEGmPE4e6mEKli", name: "Nicole" }, { id: "ODq5zmih8GrVes37Dizd", name: "Patrick" },
    { id: "5Q0t7uMcjvnagumLfvZi", name: "Paul" }, { id: "21m00Tcm4TlvDq8ikWAM", name: "Rachel" },
    { id: "yoZ06aMxZJJ28mfd3POQ", name: "Sam" }, { id: "EXAVITQu4vr4xnSDxMaL", name: "Sarah" },
    { id: "pMsXgVXv3BLzUgSXRplE", name: "Serena" }, { id: "GBv7mTt0atIp3Br8iCZE", name: "Thomas" },
    { id: "knrPHWnBmmDHMoiMeP3l", name: "Santa Claus" }
];


const YTP_SCRIPT_SCHEMA = {
  type: "object",
  properties: {
    scenes: {
      type: "array",
      description: "An array of scenes for the YTP video.",
      items: {
        type: "object",
        properties: {
          background_prompt: {
            type: "string",
            description: "A DALL-E prompt for the background image of the scene. Should be surreal, glitchy, or funny.",
          },
          elements: {
            type: "array",
            description: "An array of elements (characters or objects) in the scene.",
            items: {
              type: "object",
              properties: {
                asset_prompt: {
                  type: "string",
                  description: "A DALL-E prompt for a single, isolated visual element with a transparent background. e.g., 'a cartoon dog, pixel art style', 'a photorealistic banana'.",
                },
                character_name: {
                   type: "string",
                   description: "The name of the character speaking or being represented. Use one of the provided character names. If the element is not a character, use 'none'.",
                },
                dialogue: {
                  type: "string",
                  description: "A short, nonsensical, or out-of-context line of dialogue for this element. Max 10 words. Can be an empty string.",
                },
                position: {
                  type: "object",
                  properties: {
                    x: { type: "number", description: "X-coordinate in percentage (0-100)." },
                    y: { type: "number", description: "Y-coordinate in percentage (0-100)." },
                  },
                  required: ["x", "y"],
                },
                size: { type: "number", description: "The width of the asset as a percentage of the stage width (e.g. 30 for 30%)."},
                animation: {
                  type: "string",
                  enum: ["none", "shake", "zoom-in", "slide-in-left", "bounce"],
                  description: "A simple animation to apply to the element. 'bounce' makes the element move and bounce off the edges of the video player.",
                },
              },
              required: ["asset_prompt", "character_name", "dialogue", "position", "size", "animation"],
            },
          },
        },
        required: ["background_prompt", "elements"],
      },
    },
  },
  required: ["scenes"],
};


generateBtn.addEventListener('click', async () => {
    const userPrompt = promptInput.value;
    if (!userPrompt) {
        showError("Please enter a prompt for your YTP!");
        return;
    }

    // --- UI Setup ---
    setLoading(true, '1. Creating a bizarre script...');
    hideError();
    playerContainer.classList.add('hidden');
    videoPlayer.style.display = 'none';
    stage.style.display = 'block';
    postGenerationActions.classList.add('hidden');
    
    try {
        // --- Step 1: Generate Script ---
        const characterInfo = getCharacterInfo();
        const characterPrompt = `The video must feature the following characters: ${JSON.stringify(characterInfo)}. When assigning dialogue, you MUST use the "character_name" property to specify which character is speaking.`;

        // --- Step 1: Generate Script ---
        const script = await generateScript(userPrompt, characterPrompt);

        // --- Step 2: Generate Assets ---
        setLoading(true, '2. Generating images and audio...');
        const populatedScript = await generateAssets(script, characterInfo);

        // --- Step 3: Record YTP as a video ---
        setLoading(true, '3. Recording video... (this can take a moment)');
        const videoBlob = await recordYTP(populatedScript);
        const videoUrl = await websim.upload(videoBlob);

        // --- Step 4: Save to Database ---
        setLoading(true, '4. Saving masterpiece to the archives...');
        if (populatedScript.scenes && populatedScript.scenes.length > 0) {
            await room.collection('ytp_v2').create({
                prompt: userPrompt,
                script: populatedScript,
                thumbnail_url: populatedScript.scenes[0].background_url,
                video_url: videoUrl,
            });
        }

        // --- Step 5: Play YTP ---
        setLoading(false);
        playerContainer.classList.remove('hidden');
        await playYTP({ video_url: videoUrl });

        // --- Show post-generation actions ---
        postGenerationActions.classList.remove('hidden');
        replayBtn.onclick = () => playYTP({ video_url: videoUrl });
        downloadBtn.onclick = () => {
            const a = document.createElement('a');
            a.href = videoUrl;
            a.download = `ytp_${userPrompt.substring(0, 20)}.webm`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        };

    } catch (error) {
        console.error("YTP Generation Failed:", error);
        showError(`Something went wrong: ${error.message}`);
        setLoading(false);
    }
});

showGeneratorBtn.addEventListener('click', () => switchView('generator'));
showGalleryBtn.addEventListener('click', () => switchView('gallery'));


// --- Functions ---

function switchView(viewName) {
    if (viewName === 'generator') {
        generatorView.classList.remove('hidden');
        galleryView.classList.add('hidden');
        showGeneratorBtn.classList.add('active');
        showGalleryBtn.classList.remove('active');
    } else {
        generatorView.classList.add('hidden');
        galleryView.classList.remove('hidden');
        showGeneratorBtn.classList.remove('active');
        showGalleryBtn.classList.add('active');
    }
}

function setLoading(isLoading, statusText = '') {
    generateBtn.disabled = isLoading;
    if (isLoading) {
        loadingIndicator.classList.remove('hidden');
        loadingStatus.textContent = statusText;
        postGenerationActions.classList.add('hidden');
    } else {
        loadingIndicator.classList.add('hidden');
    }
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
}

function hideError() {
    errorMessage.classList.add('hidden');
}

async function generateScript(userPrompt, characterPrompt) {
    const systemMessage = `You are a chaotic and surreal YouTube Poop (YTP) script generator. Your goal is to create a short, funny, and nonsensical script based on the user's prompt. A YTP often involves rapid cuts, repeated sounds, glitches, and unexpected juxtapositions. Generate a script with 3 to 5 scenes. Each scene should have 1 to 3 elements. Keep dialogue very short and strange. The 'bounce' animation is good for elements that should move around the screen chaotically. ${characterPrompt} Respond directly with JSON following this schema, and no other text: ${JSON.stringify(YTP_SCRIPT_SCHEMA)}`;

    const completion = await websim.chat.completions.create({
        messages: [{
            role: "system",
            content: systemMessage
        }, {
            role: "user",
            content: userPrompt,
        }],
        json: true,
    });
    
    return JSON.parse(completion.content);
}

async function generateAssets(script, characterInfo) {
    const assetPromises = [];
    const characterMap = new Map(characterInfo.map(c => [c.name, c]));

    for (const scene of script.scenes) {
        // Generate background
        assetPromises.push(
            websim.imageGen({ prompt: scene.background_prompt, aspect_ratio: "16:9" })
                .then(result => scene.background_url = result.url)
        );

        for (const element of scene.elements) {
            // Generate element image
            assetPromises.push(
                websim.imageGen({ prompt: element.asset_prompt, transparent: true })
                    .then(result => element.asset_url = result.url)
            );
            // Generate TTS audio
            if (element.dialogue && element.dialogue.trim() !== "" && element.character_name !== 'none') {
                const character = characterMap.get(element.character_name);
                const voiceId = character ? character.voice : 'en-male'; // Default voice
                assetPromises.push(
                    websim.textToSpeech({ text: element.dialogue, voice: voiceId })
                        .then(result => element.audio_url = result.url)
                );
            }
        }
    }

    await Promise.all(assetPromises);
    return script;
}

async function playYTP(ytp) {
    stage.innerHTML = '';
    stage.style.display = 'none';
    videoPlayer.style.display = 'block';

    playerContainer.classList.remove('hidden');
    hideError();
    setLoading(true, 'Loading video...');

    videoPlayer.src = ytp.video_url;
    videoPlayer.oncanplay = () => {
        setLoading(false);
        videoPlayer.play();
    };
    videoPlayer.onerror = () => {
        showError("Could not load video file.");
        setLoading(false);
    };
}

/**
 * A helper class to manage the state and drawing of an animated element
 * for the video recording process.
 */
class ElementAnimator {
    constructor(element, image, bounds) {
        this.element = element;
        this.image = image;
        this.bounds = bounds; // { width, height } of the canvas

        // Convert percentage-based position and size to pixel values
        this.w = (element.size / 100) * this.bounds.width;
        this.h = this.image ? (this.w / this.image.width) * this.image.height : this.w;
        this.x = (element.position.x / 100) * this.bounds.width;
        this.y = (element.position.y / 100) * this.bounds.height;

        // Animation state
        this.dx = 5; // Horizontal velocity for bounce
        this.dy = 5; // Vertical velocity for bounce
    }

    updateAndDraw(ctx, timestamp) {
        if (!this.image) return;

        ctx.save();
        
        // Handle animations that modify position over time
        if (this.element.animation === 'bounce') {
            this.x += this.dx;
            this.y += this.dy;

            // Bounce off edges
            if (this.x - this.w / 2 < 0 || this.x + this.w / 2 > this.bounds.width) this.dx *= -1;
            if (this.y - this.h / 2 < 0 || this.y + this.h / 2 > this.bounds.height) this.dy *= -1;
        }

        let drawX = this.x;
        let drawY = this.y;

        // Handle animations that are frame-based (like shake)
        if (this.element.animation === 'shake') {
            const shakeAmount = 10;
            drawX += (Math.random() - 0.5) * shakeAmount;
            drawY += (Math.random() - 0.5) * shakeAmount;
        }
        
        ctx.translate(drawX, drawY);

        // Draw the image centered on its x/y coordinates
        ctx.drawImage(this.image, -this.w / 2, -this.h / 2, this.w, this.h);
        
        ctx.restore();
    }
}


async function recordYTP(script) {
    const FRAME_RATE = 30;
    const DURATION_PER_SCENE_WITHOUT_AUDIO = 3; // seconds
    const VIDEO_WIDTH = 1280;
    const VIDEO_HEIGHT = 720;

    const canvas = document.createElement('canvas');
    canvas.width = VIDEO_WIDTH;
    canvas.height = VIDEO_HEIGHT;
    const ctx = canvas.getContext('2d');

    const writer = new WebMWriter({
        quality: 0.95,
        frameRate: FRAME_RATE,
    });

    const loadImage = (src) => new Promise((resolve, reject) => {
        if (!src) return resolve(null);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = (e) => {
            console.error(`Failed to load image: ${src}`, e);
            resolve(null); // Resolve with null to not break the whole process
        };
        img.src = src;
    });

    const getAudioDuration = (url) => new Promise((resolve) => {
        if (!url) return resolve(0);
        const audio = new Audio();
        audio.src = url;
        audio.addEventListener('loadedmetadata', () => resolve(audio.duration));
        audio.addEventListener('error', () => resolve(0));
    });

    for (const scene of script.scenes) {
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);

        const backgroundImage = await loadImage(scene.background_url);
        const elementImages = await Promise.all(
            scene.elements.map(el => loadImage(el.asset_url))
        );

        let sceneDuration = 0;
        const audioDurations = await Promise.all(scene.elements.map((el, i) => getAudioDuration(el.audio_url)));
        sceneDuration = audioDurations.reduce((sum, duration) => sum + duration, 0);

        if (sceneDuration === 0) {
            sceneDuration = DURATION_PER_SCENE_WITHOUT_AUDIO;
        }

        const animators = scene.elements.map((element, index) => {
            return new ElementAnimator(element, elementImages[index], {
                width: VIDEO_WIDTH,
                height: VIDEO_HEIGHT
            });
        });

        const totalFrames = Math.round(sceneDuration * FRAME_RATE);
        for (let i = 0; i < totalFrames; i++) {
            const timestamp = i / FRAME_RATE;

            // Clear canvas
            ctx.fillStyle = 'black';
            ctx.fillRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);

            // Draw background
            if (backgroundImage) {
                ctx.drawImage(backgroundImage, 0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);
            }

            // Update and draw each element
            animators.forEach(animator => {
                if(animator.image) { // Don't try to draw if image failed to load
                    animator.updateAndDraw(ctx, timestamp);
                }
            });

            // Add frame to writer
            writer.addFrame(canvas);
            
            // A small delay to allow the event loop to breathe
            if (i % 10 === 0) {
                await new Promise(resolve => setTimeout(resolve, 0));
            }
        }
    }

    const blob = await writer.complete();
    return new File([blob], "ytp.webm", { type: "video/webm" });
}


// --- Gallery Functions ---
function renderGallery(ytps) {
    galleryGrid.innerHTML = '';
    if (!ytps || ytps.length === 0) {
        galleryGrid.innerHTML = '<p>The gallery is empty. Generate a YTP to add one!</p>';
        return;
    }

    // Newest first
    const reversedYtps = [...ytps].reverse();

    reversedYtps.forEach(ytp => {
        if (!ytp.script || !ytp.thumbnail_url || !ytp.video_url) return; // Skip incomplete records

        const card = document.createElement('div');
        card.className = 'gallery-card';
        
        const thumbnail = document.createElement('img');
        thumbnail.src = ytp.thumbnail_url;
        thumbnail.alt = `Thumbnail for: ${ytp.prompt}`;
        thumbnail.className = 'gallery-thumbnail';

        const info = document.createElement('div');
        info.className = 'gallery-info';

        const prompt = document.createElement('p');
        prompt.className = 'gallery-prompt';
        prompt.textContent = ytp.prompt;

        const author = document.createElement('p');
        author.className = 'gallery-author';
        author.innerHTML = `<img src="https://images.websim.com/avatar/${ytp.username}" class="avatar"> by ${ytp.username}`;

        const buttonGroup = document.createElement('div');
        buttonGroup.className = 'gallery-buttons';

        const replayButton = document.createElement('button');
        replayButton.textContent = 'Replay';
        replayButton.className = 'replay-btn';
        replayButton.onclick = async () => {
            await playYTP(ytp);
        };

        const downloadButton = document.createElement('button');
        downloadButton.textContent = 'Download';
        downloadButton.className = 'download-btn-gallery';
        downloadButton.onclick = () => {
            const a = document.createElement('a');
            a.href = ytp.video_url;
            a.download = `ytp_${ytp.prompt.substring(0, 20)}.webm`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        };
        
        buttonGroup.append(replayButton, downloadButton);
        info.append(prompt, author, buttonGroup);
        card.append(thumbnail, info);
        galleryGrid.appendChild(card);
    });
}


// --- Advanced Options Logic ---
function updateCharacterCards() {
    characterSettings.innerHTML = '';
    const count = parseInt(charCountInput.value, 10);

    for (let i = 1; i <= count; i++) {
        const card = document.createElement('div');
        card.className = 'character-card';

        const title = document.createElement('h4');
        title.textContent = `Character ${i}`;

        const nameGroup = document.createElement('div');
        nameGroup.className = 'option-group';
        const nameLabel = document.createElement('label');
        nameLabel.textContent = 'Name';
        nameLabel.htmlFor = `char-name-${i}`;
        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.id = `char-name-${i}`;
        nameInput.className = 'char-name-input';
        nameInput.value = `Character ${i}`;
        nameGroup.append(nameLabel, nameInput);

        const voiceGroup = document.createElement('div');
        voiceGroup.className = 'option-group';
        const voiceLabel = document.createElement('label');
        voiceLabel.textContent = 'Voice';
        voiceLabel.htmlFor = `char-voice-${i}`;
        const voiceSelect = document.createElement('select');
        voiceSelect.id = `char-voice-${i}`;
        voiceSelect.className = 'char-voice-select';

        AVAILABLE_VOICES.forEach((voice, index) => {
            const option = document.createElement('option');
            option.value = voice.id;
            option.textContent = voice.name;
            voiceSelect.appendChild(option);
        });
        // Set a different default voice for each character card
        voiceSelect.selectedIndex = (i - 1) % AVAILABLE_VOICES.length;

        voiceGroup.append(voiceLabel, voiceSelect);
        card.append(title, nameGroup, voiceGroup);
        characterSettings.appendChild(card);
    }
}

function getCharacterInfo() {
    const characters = [];
    const count = parseInt(charCountInput.value, 10);
    for (let i = 1; i <= count; i++) {
        const name = document.getElementById(`char-name-${i}`).value;
        const voice = document.getElementById(`char-voice-${i}`).value;
        if (name) {
            characters.push({ name, voice });
        }
    }
    return characters;
}

toggleOptionsBtn.addEventListener('click', () => {
    const isHidden = optionsPanel.classList.toggle('hidden');
    toggleOptionsBtn.textContent = isHidden ? '(Show)' : '(Hide)';
});

charCountInput.addEventListener('input', updateCharacterCards);

// Initial setup
document.addEventListener('DOMContentLoaded', () => {
    updateCharacterCards();
    room.collection('ytp_v2').subscribe(renderGallery);
    room.collection('ytp_v1').subscribe(oldYtps => {
         // This is to render old records if needed, you might not want this.
        const currentYtps = room.collection('ytp_v2').getList();
        if(currentYtps.length === 0 && oldYtps.length > 0) {
            renderGallery(oldYtps.filter(y => y.script)); // render old ones if no new ones exist
        }
    });
});