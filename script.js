const generateBtn = document.getElementById('generate-btn');
const promptInput = document.getElementById('prompt-input');
const loadingIndicator = document.getElementById('loading-indicator');
const loadingStatus = document.getElementById('loading-status');
const playerContainer = document.getElementById('player-container');
const stage = document.getElementById('stage');
const errorMessage = document.getElementById('error-message');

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
                dialogue: {
                  type: "string",
                  description: "A short, nonsensical, or out-of-context line of dialogue for this element. Max 10 words.",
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
                  enum: ["none", "shake", "zoom-in", "slide-in-left"],
                  description: "A simple animation to apply to the element.",
                },
              },
              required: ["asset_prompt", "dialogue", "position", "size", "animation"],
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
        const script = await generateScript(userPrompt);

        // --- Step 2: Generate Assets ---
        setLoading(true, '2. Generating images and audio...');
        const populatedScript = await generateAssets(script);

        // --- Step 3: Play YTP ---
        setLoading(false);
        playerContainer.classList.remove('hidden');
        await playYTP(populatedScript);

    } catch (error) {
        console.error("YTP Generation Failed:", error);
        showError(`Something went wrong: ${error.message}`);
        setLoading(false);
    }
});

function setLoading(isLoading, statusText = '') {
    generateBtn.disabled = isLoading;
    if (isLoading) {
        loadingIndicator.style.display = 'block';
        loadingStatus.textContent = statusText;
    } else {
        loadingIndicator.style.display = 'none';
    }
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
}

function hideError() {
    errorMessage.classList.add('hidden');
}

async function generateScript(userPrompt) {
    const completion = await websim.chat.completions.create({
        messages: [{
            role: "system",
            content: `You are a chaotic and surreal YouTube Poop (YTP) script generator. Your goal is to create a short, funny, and nonsensical script based on the user's prompt. A YTP often involves rapid cuts, repeated sounds, glitches, and unexpected juxtapositions. Generate a script with 3 to 5 scenes. Each scene should have 1 to 3 elements. Keep dialogue very short and strange. Respond directly with JSON following this schema, and no other text: ${JSON.stringify(YTP_SCRIPT_SCHEMA)}`
        }, {
            role: "user",
            content: userPrompt,
        }],
        json: true,
    });
    
    return JSON.parse(completion.content);
}

async function generateAssets(script) {
    const assetPromises = [];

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
            if (element.dialogue && element.dialogue.trim() !== "") {
                assetPromises.push(
                    websim.textToSpeech({ text: element.dialogue, voice: "en-male" })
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

    for (const scene of script.scenes) {
        // Set background
        stage.style.backgroundImage = `url(${scene.background_url})`;

        const sceneElements = [];
        const audioPromises = [];

        // Add elements and prepare audio
        for (const element of scene.elements) {
            const img = document.createElement('img');
            img.src = element.asset_url;
            img.classList.add('scene-asset');
            img.style.left = `${element.position.x}%`;
            img.style.top = `${element.position.y}%`;
            img.style.width = `${element.size || 25}%`; // Default size if not provided
            
            // Apply animation class
            if (element.animation && element.animation !== 'none') {
                img.classList.add(element.animation);
            }
            
            stage.appendChild(img);
            sceneElements.push(img);

            if (element.audio_url) {
                const audio = new Audio(element.audio_url);
                audioPromises.push(audio.play());
            }
        }
        
        // Wait for all audio in the scene to start playing
        await Promise.all(audioPromises).catch(e => console.error("Audio play failed:", e));

        // A crude way to time scenes: wait for a fixed duration.
        // A more advanced version could wait for audio to finish.
        await new Promise(resolve => setTimeout(resolve, 3000)); // 3 second scenes

        // Clear stage for next scene
        sceneElements.forEach(el => el.remove());
    }
    
    // Final scene clear
    stage.innerHTML = '';
    stage.style.backgroundImage = 'none';
    loadingStatus.textContent = 'YTP Finished!';
    loadingIndicator.style.display = 'block';
    await new Promise(resolve => setTimeout(resolve, 2000));
    loadingIndicator.style.display = 'none';
}

