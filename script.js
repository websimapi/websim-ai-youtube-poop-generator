const generateBtn = document.getElementById('generate-btn');
const promptInput = document.getElementById('prompt-input');
const loadingIndicator = document.getElementById('loading-indicator');
const loadingStatus = document.getElementById('loading-status');
const playerContainer = document.getElementById('player-container');
const stage = document.getElementById('stage');
const errorMessage = document.getElementById('error-message');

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


const EFFECT_PRESETS = {
    // CSS Filter based effects
    "invert": "invert(1)",
    "hue-shift": "hue-rotate(90deg)",
    "blur-light": "blur(4px)",
    "blur-heavy": "blur(10px)",
    "saturate": "saturate(3)",
    // Class-based effects (require CSS)
    "glitch": "glitch-effect",
    "color-overlay-red": "rgba(255, 0, 0, 0.4)",
    "color-overlay-blue": "rgba(0, 0, 255, 0.4)",
    "color-overlay-green": "rgba(0, 255, 0, 0.4)",
};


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
          background_effects: {
              type: "array",
              description: "A list of visual effects to apply to the background. For example: ['invert', 'glitch', 'blur-heavy']",
              items: {
                  type: "string",
                  enum: Object.keys(EFFECT_PRESETS)
              }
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
                effects: {
                    type: "array",
                    description: "A list of visual effects to apply to this element. For example: ['invert', 'blur-light']",
                    items: {
                        type: "string",
                        enum: ["invert", "hue-shift", "blur-light", "saturate"] // Limited set for elements
                    }
                }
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
    
    try {
        // --- Step 1: Generate Script ---
        const characterInfo = getCharacterInfo();
        const characterPrompt = `The video must feature the following characters: ${JSON.stringify(characterInfo)}. When assigning dialogue, you MUST use the "character_name" property to specify which character is speaking.`;
        const allowEffects = document.getElementById('allow-effects-toggle').checked;

        // --- Step 1: Generate Script ---
        const script = await generateScript(userPrompt, characterPrompt, allowEffects);

        // --- Step 2: Generate Assets ---
        setLoading(true, '2. Generating images and audio...');
        const populatedScript = await generateAssets(script, characterInfo);

        // --- Step 4: Save to Database ---
        setLoading(true, '3. Saving masterpiece to the archives...');
        if (populatedScript.scenes && populatedScript.scenes.length > 0) {
            await room.collection('ytp_v1').create({
                prompt: userPrompt,
                script: populatedScript,
                thumbnail_url: populatedScript.scenes[0].background_url,
            });
        }

        // --- Step 5: Play YTP ---
        setLoading(false);
        playerContainer.classList.remove('hidden');
        await playYTP(populatedScript);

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

async function generateScript(userPrompt, characterPrompt, allowEffects) {
    let effectsInstruction = `Feel free to use the 'background_effects' and 'effects' properties to make the video more chaotic and visually jarring.`;
    if (!allowEffects) {
        effectsInstruction = `You are NOT allowed to use visual effects. The 'background_effects' and 'effects' properties MUST be empty arrays [].`;
    }

    const systemMessage = `You are a chaotic and surreal YouTube Poop (YTP) script generator. Your goal is to create a short, funny, and nonsensical script based on the user's prompt. A YTP often involves rapid cuts, repeated sounds, glitches, and unexpected juxtapositions. Generate a script with 3 to 5 scenes. Each scene should have 1 to 3 elements. Keep dialogue very short and strange. The 'bounce' animation is good for elements that should move around the screen chaotically. ${effectsInstruction} ${characterPrompt} Respond directly with JSON following this schema, and no other text: ${JSON.stringify(YTP_SCRIPT_SCHEMA)}`;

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

async function playYTP(script) {
    stage.innerHTML = ''; // Clear previous YTP
    // Re-add the effects overlay after clearing
    const effectsOverlay = document.createElement('div');
    effectsOverlay.id = 'background-effects-overlay';
    stage.appendChild(effectsOverlay);

    // Make sure player is visible
    playerContainer.classList.remove('hidden');
    hideError();
    setLoading(true, 'Playing YTP...');
    
    let animationFrameId = null; // To control the animation loop

    for (const scene of script.scenes) {
        // Set background
        stage.style.backgroundImage = `url(${scene.background_url})`;
        
        // Handle background effects
        const overlay = document.getElementById('background-effects-overlay');
        applyEffects(stage, overlay, scene.background_effects);

        const sceneElements = [];
        const bouncingElements = [];

        // Add all visual elements to the stage first
        for (const element of scene.elements) {
            const img = document.createElement('img');
            img.src = element.asset_url;
            img.classList.add('scene-asset');
            img.style.left = `${element.position.x}%`;
            img.style.top = `${element.position.y}%`;
            img.style.width = `${element.size || 25}%`; // Default size if not provided
            
            // Apply element-specific effects (filters only for now)
            applyEffects(img, null, element.effects);

            if (element.animation && element.animation !== 'none') {
                 if (element.animation === 'bounce') {
                    // Prepare for JS-based animation
                    bouncingElements.push({
                        el: img,
                        x: element.position.x,
                        y: element.position.y,
                        // Assign a random initial velocity
                        vx: (Math.random() - 0.5) * 0.4, // Velocity in % per frame
                        vy: (Math.random() - 0.5) * 0.4
                    });
                } else {
                    // Use existing CSS animation
                    img.classList.add(element.animation);
                }
            }
            
            stage.appendChild(img);
            sceneElements.push(img);
        }

        // Start animation loop for bouncing elements
        if (bouncingElements.length > 0) {
            let lastTime = 0;
            const animateBounce = (timestamp) => {
                if (!lastTime) lastTime = timestamp;
                const deltaTime = timestamp - lastTime;
                lastTime = timestamp;

                // Move each bouncing element
                bouncingElements.forEach(item => {
                    const rect = item.el.getBoundingClientRect();
                    const parentRect = stage.getBoundingClientRect();
                    
                    // Update position
                    item.x += item.vx * (deltaTime / 16); // Normalize velocity to ~60fps
                    item.y += item.vy * (deltaTime / 16);

                    // Bounce off walls
                    // rect width/height in % of parent
                    const elWidthPercent = (rect.width / parentRect.width) * 100;
                    const elHeightPercent = (rect.height / parentRect.height) * 100;
                    
                    if (item.x - elWidthPercent / 2 < 0) {
                        item.x = elWidthPercent / 2;
                        item.vx *= -1;
                    }
                    if (item.x + elWidthPercent / 2 > 100) {
                        item.x = 100 - elWidthPercent / 2;
                        item.vx *= -1;
                    }
                    if (item.y - elHeightPercent / 2 < 0) {
                        item.y = elHeightPercent / 2;
                        item.vy *= -1;
                    }
                    if (item.y + elHeightPercent / 2 > 100) {
                        item.y = 100 - elHeightPercent / 2;
                        item.vy *= -1;
                    }

                    item.el.style.left = `${item.x}%`;
                    item.el.style.top = `${item.y}%`;
                });
                
                animationFrameId = requestAnimationFrame(animateBounce);
            };
            animationFrameId = requestAnimationFrame(animateBounce);
        }

        // Now, play audio for each element sequentially
        const elementsWithAudio = scene.elements.filter(el => el.audio_url);
        if (elementsWithAudio.length > 0) {
            for (const element of elementsWithAudio) {
                 await playAudioAndWait(element.audio_url);
            }
        } else {
            // If there's no audio in the scene, just wait for a fixed duration
            await new Promise(resolve => setTimeout(resolve, 3000));
        }

        // Stop the animation loop for the next scene
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
        }

        // Clear stage for next scene
        sceneElements.forEach(el => el.remove());
        // Clear background effects for the next scene
        applyEffects(stage, overlay, []);
    }
    
    // Final scene clear
    stage.innerHTML = '';
    // Re-add overlay for next playback
    const finalOverlay = document.createElement('div');
    finalOverlay.id = 'background-effects-overlay';
    stage.appendChild(finalOverlay);
    stage.style.backgroundImage = 'none';
    setLoading(true, 'YTP Finished!');
    await new Promise(resolve => setTimeout(resolve, 2000));
    setLoading(false);
    playerContainer.classList.add('hidden');
}

/**
 * Plays an audio file and returns a promise that resolves when the audio has finished playing.
 * @param {string} url The URL of the audio file to play.
 * @returns {Promise<void>}
 */
function playAudioAndWait(url) {
    return new Promise((resolve) => {
        if (!url) {
            resolve();
            return;
        }
        const audio = new Audio(url);
        audio.onended = () => resolve();
        // Resolve on error to prevent the entire YTP from getting stuck
        audio.onerror = () => resolve(); 
        audio.play().catch(() => resolve()); // Also resolve if play() is interrupted or fails
    });
}

/**
 * Applies a list of effect presets to a target element.
 * @param {HTMLElement} targetEl The element to apply effects to (e.g., stage, or an img).
 * @param {HTMLElement | null} overlayEl The overlay element for color/glitch effects.
 * @param {string[] | undefined} effects The array of effect names from the script.
 */
function applyEffects(targetEl, overlayEl, effects) {
    if (!effects || effects.length === 0) {
        targetEl.style.filter = 'none';
        if (overlayEl) {
            overlayEl.style.backgroundColor = 'transparent';
            overlayEl.classList.remove('glitch-effect');
        }
        return;
    }

    const filters = [];
    if (overlayEl) {
        overlayEl.style.backgroundColor = 'transparent'; // Reset
        overlayEl.classList.remove('glitch-effect');
    }

    effects.forEach(effectName => {
        const effectValue = EFFECT_PRESETS[effectName];
        if (!effectValue) return;

        if (effectName.startsWith('color-overlay')) {
            if (overlayEl) overlayEl.style.backgroundColor = effectValue;
        } else if (effectName === 'glitch') {
            if (overlayEl) overlayEl.classList.add(effectValue);
        } else {
            // It's a CSS filter
            filters.push(effectValue);
        }
    });

    targetEl.style.filter = filters.length > 0 ? filters.join(' ') : 'none';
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

        const replayButton = document.createElement('button');
        replayButton.textContent = 'Replay';
        replayButton.className = 'replay-btn';
        replayButton.onclick = async () => {
            await playYTP(ytp.script);
        };
        
        info.append(prompt, author, replayButton);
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
    room.collection('ytp_v1').subscribe(renderGallery);
});