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


// --- Video Generation ---

/**
 * Gets the duration of an audio file in milliseconds.
 * @param {string} url The URL of the audio file.
 * @returns {Promise<number>}
 */
function getAudioDuration(url) {
    return new Promise((resolve, reject) => {
        if (!url) return resolve(0);
        const audio = new Audio(url);
        audio.onloadedmetadata = () => {
            resolve(audio.duration * 1000); // return in ms
        };
        audio.onerror = (e) => {
            console.error(`Error loading audio metadata for ${url}:`, e);
            reject(new Error(`Failed to load audio metadata for URL: ${url}`));
        };
        audio.src = url;
    });
}

/**
 * Preloads an image and returns an Image element.
 * @param {string} url URL of the image.
 * @returns {Promise<HTMLImageElement>}
 */
function loadImage(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous'; // Required for canvas tainting rules
        img.onload = () => resolve(img);
        img.onerror = (err) => reject(new Error(`Failed to load image: ${url}`));
        img.src = url;
    });
}


/**
 * Renders the entire YTP scene by scene onto a canvas context for video capture.
 * Now also plays audio live during rendering for MediaRecorder to capture.
 * @param {object} script The YTP script.
 * @param {CanvasRenderingContext2D} ctx The canvas context to draw on.
 * @param {number} width The canvas width.
 * @param {number} height The canvas height.
 * @param {AudioContext} audioContext The audio context for audio playback.
 * @param {AudioDestinationNode} audioDestination The audio destination for MediaRecorder.
 */
async function renderYTPtoCanvas(script, ctx, width, height, audioContext, audioDestination) {
    console.log("Starting YTP render to canvas with live audio...");
    // 1. Preload all images for the entire YTP
    const imageCache = {};
    const imagePromises = [];
    script.scenes.forEach((scene, i) => {
        if(scene.background_url) {
            imagePromises.push(loadImage(scene.background_url).then(img => imageCache[scene.background_url] = img).catch(e => console.error(`Failed to load background for scene ${i}:`, e)));
        }
        scene.elements.forEach((element, j) => {
            if (element.asset_url) {
                imagePromises.push(loadImage(element.asset_url).then(img => imageCache[element.asset_url] = img).catch(e => console.error(`Failed to load asset for scene ${i} element ${j}:`, e)));
            }
        });
    });
    await Promise.all(imagePromises);
    console.log("All images preloaded for canvas rendering.");

    // 2. Animate scene by scene with live audio playback
    const fps = 30;
    const frameDuration = 1000 / fps;

    for (const scene of script.scenes) {
        console.log("Starting scene with elements:", scene.elements.length);
        
        // Determine scene duration from its audio
        let sceneDurationMs = 0;
        const elementsWithAudio = scene.elements.filter(el => el.audio_url);
        if (elementsWithAudio.length > 0) {
            try {
                // Calculate total audio duration for this scene
                const audioDurations = await Promise.all(elementsWithAudio.map(el => getAudioDuration(el.audio_url)));
                sceneDurationMs = audioDurations.reduce((sum, duration) => sum + duration, 0);
                console.log(`Scene audio duration calculated: ${sceneDurationMs}ms from ${elementsWithAudio.length} audio clips`);
            } catch (error) {
                console.error("Could not determine scene duration from audio, defaulting to 3s.", error);
                sceneDurationMs = 3000;
            }
        } else {
            sceneDurationMs = 3000; // Default 3 seconds for silent scenes
        }

        // Prepare elements for animation
        const sceneElements = scene.elements.map(el => ({
            ...el,
            img: imageCache[el.asset_url],
            // For bounce animation state
            x: el.position.x / 100 * width,
            y: el.position.y / 100 * height,
            vx: (Math.random() - 0.5) * 8, // pixels per frame
            vy: (Math.random() - 0.5) * 8,
        }));
        const background = imageCache[scene.background_url];

        // Start playing audio for this scene
        const audioPromises = [];
        let audioStartTime = 0;
        for (const element of elementsWithAudio) {
            if (element.audio_url) {
                console.log(`Scheduling audio playback for: "${element.dialogue}" at ${audioStartTime}ms`);
                const audioPromise = new Promise((resolve) => {
                    setTimeout(async () => {
                        try {
                            await playAudioThroughDestination(element.audio_url, audioContext, audioDestination);
                            console.log(`Finished playing audio: "${element.dialogue}"`);
                        } catch (error) {
                            console.error(`Error playing audio for "${element.dialogue}":`, error);
                        }
                        resolve();
                    }, audioStartTime);
                });
                audioPromises.push(audioPromise);
                
                // Add duration to start time for next audio
                try {
                    const duration = await getAudioDuration(element.audio_url);
                    audioStartTime += duration;
                } catch (error) {
                    console.error("Error getting audio duration, using default:", error);
                    audioStartTime += 2000; // Default 2 seconds
                }
            }
        }

        // Render each frame of the scene
        const totalFrames = Math.ceil(sceneDurationMs / frameDuration);
        console.log(`Rendering ${totalFrames} frames for scene duration ${sceneDurationMs}ms`);
        
        for (let i = 0; i < totalFrames; i++) {
            const timeInScene = i * frameDuration;

            // Clear canvas and draw background
            ctx.clearRect(0, 0, width, height);
            if (background) {
                ctx.drawImage(background, 0, 0, width, height);
            }

            // Draw each element
            sceneElements.forEach(element => {
                if (!element.img) return; // Skip if image failed to load
                ctx.save();
                
                const imgWidth = (element.size / 100) * width;
                const imgHeight = (imgWidth / element.img.width) * element.img.height;
                let x = element.position.x / 100 * width;
                let y = element.position.y / 100 * height;

                // Handle animations
                const animationDuration = 1000; // 1s for most animations
                const progress = Math.min(timeInScene / animationDuration, 1);

                switch (element.animation) {
                    case 'shake':
                        ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
                        break;
                    case 'zoom-in':
                        const scale = 1 + progress * 2; // Zoom from 1x to 3x
                        ctx.translate(x, y);
                        ctx.scale(scale, scale);
                        ctx.translate(-x, -y);
                        break;
                    case 'slide-in-left':
                        const startX = -imgWidth;
                        const endX = x;
                        x = startX + (endX - startX) * progress;
                        break;
                    case 'bounce':
                        element.x += element.vx;
                        element.y += element.vy;
                        if (element.x - imgWidth / 2 < 0) { element.x = imgWidth / 2; element.vx *= -1; }
                        if (element.x + imgWidth / 2 > width) { element.x = width - imgWidth / 2; element.vx *= -1; }
                        if (element.y - imgHeight / 2 < 0) { element.y = imgHeight / 2; element.vy *= -1; }
                        if (element.y + imgHeight / 2 > height) { element.y = height - imgHeight / 2; element.vy *= -1; }
                        x = element.x;
                        y = element.y;
                        break;
                }
                
                ctx.drawImage(element.img, x - imgWidth / 2, y - imgHeight / 2, imgWidth, imgHeight);
                ctx.restore();
            });

            // Wait for next frame time
            await new Promise(resolve => setTimeout(resolve, frameDuration));
        }

        // Wait for all audio in this scene to finish
        await Promise.all(audioPromises);
        console.log("Scene completed with all audio finished");
    }
    console.log("Finished rendering YTP to canvas with live audio.");
}

/**
 * Plays audio through the Web Audio API destination for MediaRecorder to capture.
 * @param {string} url The audio URL.
 * @param {AudioContext} audioContext The audio context.
 * @param {AudioDestinationNode} audioDestination The destination node.
 * @returns {Promise<void>}
 */
async function playAudioThroughDestination(url, audioContext, audioDestination) {
    return new Promise(async (resolve, reject) => {
        try {
            console.log(`Attempting to play audio through destination: ${url}`);
            
            // Method 1: Try Web Audio API with fetch
            try {
                console.log(`Method 1: Fetching audio data for Web Audio API: ${url}`);
                const response = await fetch(url, {
                    mode: 'cors',
                    headers: {
                        'Accept': 'audio/*',
                        'Cache-Control': 'no-cache'
                    }
                });
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const arrayBuffer = await response.arrayBuffer();
                console.log(`Successfully fetched ${arrayBuffer.byteLength} bytes of audio data`);
                
                const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
                console.log(`Audio decoded successfully: ${audioBuffer.duration}s, ${audioBuffer.numberOfChannels} channels`);
                
                // Create buffer source and play through destination
                const source = audioContext.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(audioDestination);
                
                source.onended = () => {
                    console.log(`Audio playback completed via Web Audio API: ${url}`);
                    resolve();
                };
                
                source.start(0);
                console.log(`Started audio playback via Web Audio API: ${url}`);
                return; // Success!
                
            } catch (webAudioError) {
                console.warn(`Method 1 (Web Audio API) failed for ${url}:`, webAudioError);
            }
            
            // Method 2: Try Audio element with MediaElementSource
            try {
                console.log(`Method 2: Using Audio element with MediaElementSource: ${url}`);
                const audio = new Audio();
                audio.crossOrigin = 'anonymous';
                
                await new Promise((audioResolve, audioReject) => {
                    audio.oncanplaythrough = () => audioResolve();
                    audio.onerror = (error) => audioReject(error);
                    audio.onloadstart = () => console.log(`Audio element started loading: ${url}`);
                    audio.onloadeddata = () => console.log(`Audio element loaded data: ${url}`);
                    
                    // Timeout to prevent hanging
                    setTimeout(() => audioReject(new Error('Audio loading timeout')), 10000);
                    
                    audio.src = url;
                    audio.load();
                });
                
                console.log(`Audio element ready, creating MediaElementSource: ${url}`);
                const source = audioContext.createMediaElementSource(audio);
                
                // Create gain node for volume control and connect to destination
                const gainNode = audioContext.createGain();
                gainNode.gain.value = 1.0;
                source.connect(gainNode);
                gainNode.connect(audioDestination);
                
                // Also connect to speakers so we can hear it during generation
                gainNode.connect(audioContext.destination);
                
                await new Promise((playResolve) => {
                    audio.onended = () => {
                        console.log(`Audio element playback completed: ${url}`);
                        playResolve();
                    };
                    
                    audio.onerror = (error) => {
                        console.error(`Audio element playback error: ${url}`, error);
                        playResolve(); // Continue anyway
                    };
                    
                    // Timeout safety net
                    setTimeout(() => {
                        console.warn(`Audio playback timeout, forcing completion: ${url}`);
                        playResolve();
                    }, 15000);
                    
                    audio.play().catch(playError => {
                        console.error(`Error starting audio element playback: ${url}`, playError);
                        playResolve();
                    });
                });
                
                console.log(`Method 2 completed successfully: ${url}`);
                resolve();
                return;
                
            } catch (elementError) {
                console.warn(`Method 2 (Audio element) failed for ${url}:`, elementError);
            }
            
            // Method 3: Create silence as fallback
            console.log(`All audio methods failed, creating silent placeholder: ${url}`);
            const silentBuffer = audioContext.createBuffer(1, audioContext.sampleRate * 2, audioContext.sampleRate); // 2 seconds of silence
            const source = audioContext.createBufferSource();
            source.buffer = silentBuffer;
            source.connect(audioDestination);
            
            source.onended = () => {
                console.log(`Silent placeholder completed: ${url}`);
                resolve();
            };
            
            source.start(0);
            
        } catch (error) {
            console.error(`Critical error in playAudioThroughDestination for ${url}:`, error);
            resolve(); // Always resolve to continue video generation
        }
    });
}


/**
 * Creates a single audio track by concatenating all dialogue from the script.
 * @param {object} script The YTP script.
 * @param {AudioContext} audioContext The audio context to use.
 * @returns {Promise<AudioBuffer>} The concatenated audio buffer.
 */
async function concatenateAudio(script, audioContext) {
    console.log("Starting audio concatenation...");
    if (!script || !script.scenes || script.scenes.length === 0) {
        console.log("No scenes found in script. Returning null for audio.");
        return null;
    }

    let sceneDurationsSec = [];
    try {
        sceneDurationsSec = await Promise.all(
            script.scenes.map(async (scene, i) => {
                const elementsWithAudio = scene.elements.filter(el => el.audio_url);
                if (elementsWithAudio.length > 0) {
                    try {
                        const durationsMs = await Promise.all(elementsWithAudio.map(el => getAudioDuration(el.audio_url)));
                        const totalDurationMs = durationsMs.reduce((a, b) => a + b, 0);
                        console.log(`Scene ${i} has ${elementsWithAudio.length} audio clips with total duration: ${totalDurationMs}ms`);
                        return totalDurationMs / 1000;
                    } catch (error) {
                        console.error(`Error calculating audio duration for scene ${i}, defaulting to 3s.`, error);
                        return 3;
                    }
                }
                console.log(`Scene ${i} has no audio, defaulting to 3s duration.`);
                return 3; // 3 seconds for scenes without audio
            })
        );
    } catch(e) {
        console.error("A critical error occurred while calculating scene durations. Aborting audio concatenation.", e);
        return null;
    }

    const totalDuration = sceneDurationsSec.reduce((a, b) => a + b, 0);
    console.log(`Total calculated audio duration: ${totalDuration} seconds.`);

    if (totalDuration <= 0) {
        console.warn("Total audio duration is 0 or less. No audio will be generated.");
        return null; // Return null if there's nothing to process
    }

    const bufferLength = Math.ceil(audioContext.sampleRate * totalDuration);
    let outputBuffer;
    try {
        outputBuffer = audioContext.createBuffer(1, bufferLength, audioContext.sampleRate);
    } catch (e) {
        console.error(`Error creating AudioBuffer with length ${bufferLength} and sample rate ${audioContext.sampleRate}.`, e);
        return null;
    }
    
    let currentTime = 0;
    for (let i = 0; i < script.scenes.length; i++) {
        const scene = script.scenes[i];
        const elementsWithAudio = scene.elements.filter(el => el.audio_url);
        
        let timeInScene = 0;
        for (const element of elementsWithAudio) {
            console.log(`Processing audio for scene ${i}, element: "${element.dialogue}"`);
            console.log(`Audio URL: ${element.audio_url}`);
            
            let audioBuffer = null;
            
            // Method 1: Try direct fetch (current approach)
            try {
                console.log(`Method 1: Attempting direct fetch for ${element.audio_url}`);
                const response = await fetch(element.audio_url, {
                    mode: 'cors',
                    headers: {
                        'Accept': 'audio/*'
                    }
                });
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                console.log(`Fetch successful, response headers:`, Object.fromEntries(response.headers.entries()));
                const arrayBuffer = await response.arrayBuffer();
                console.log(`ArrayBuffer size: ${arrayBuffer.byteLength} bytes`);
                
                audioBuffer = await audioContext.decodeAudioData(arrayBuffer.slice(0)); // copy buffer
                console.log(`Method 1 successful: Audio decoded, duration: ${audioBuffer.duration}s`);
                
            } catch (error) {
                console.warn(`Method 1 failed for ${element.audio_url}:`, error);
                
                // Method 2: Try using Audio element as source
                try {
                    console.log(`Method 2: Attempting Audio element approach for ${element.audio_url}`);
                    audioBuffer = await loadAudioWithElement(element.audio_url, audioContext);
                    console.log(`Method 2 successful: Audio loaded via element, duration: ${audioBuffer.duration}s`);
                    
                } catch (error2) {
                    console.warn(`Method 2 failed for ${element.audio_url}:`, error2);
                    
                    // Method 3: Try with no-cors mode (won't work for decoding, but let's see what we get)
                    try {
                        console.log(`Method 3: Attempting no-cors fetch for ${element.audio_url}`);
                        const response = await fetch(element.audio_url, { mode: 'no-cors' });
                        console.log(`Method 3: No-cors fetch completed, but opaque response received`);
                        
                        // This approach won't work for audio decoding but helps us understand the CORS issue
                        throw new Error("No-cors mode produces opaque response, cannot decode audio");
                        
                    } catch (error3) {
                        console.error(`All methods failed for ${element.audio_url}:`, error3);
                        
                        // Create a silent buffer of appropriate duration as fallback
                        const estimatedDuration = element.dialogue ? Math.max(1, element.dialogue.length * 0.1) : 1;
                        console.log(`Creating silent fallback buffer of ${estimatedDuration}s`);
                        audioBuffer = audioContext.createBuffer(1, Math.ceil(estimatedDuration * audioContext.sampleRate), audioContext.sampleRate);
                    }
                }
            }
            
            if (audioBuffer && audioBuffer.duration > 0) {
                try {
                    const outputData = outputBuffer.getChannelData(0);
                    const inputData = audioBuffer.getChannelData(0);
                    const startSample = Math.ceil((currentTime + timeInScene) * audioContext.sampleRate);
                    
                    console.log(`Copying audio data: startSample=${startSample}, inputLength=${inputData.length}, outputLength=${outputData.length}`);
                    
                    // Ensure we don't exceed buffer bounds
                    const samplesToCopy = Math.min(inputData.length, outputData.length - startSample);
                    if (samplesToCopy > 0) {
                        outputData.set(inputData.subarray(0, samplesToCopy), startSample);
                        console.log(`Successfully copied ${samplesToCopy} samples`);
                    } else {
                        console.warn(`No samples to copy: samplesToCopy=${samplesToCopy}`);
                    }
                    
                    timeInScene += audioBuffer.duration;
                } catch (copyError) {
                    console.error(`Error copying audio data:`, copyError);
                }
            } else {
                console.warn(`Invalid audio buffer for element: ${element.dialogue}`);
            }
        }
        currentTime += sceneDurationsSec[i];
    }
    
    console.log("Audio concatenation finished successfully.");
    return outputBuffer;
}

/**
 * Alternative method to load audio using Audio element (bypasses some CORS issues)
 * @param {string} url The audio URL
 * @param {AudioContext} audioContext The audio context
 * @returns {Promise<AudioBuffer>}
 */
function loadAudioWithElement(url, audioContext) {
    return new Promise((resolve, reject) => {
        const audio = new Audio();
        audio.crossOrigin = 'anonymous'; // Try to request CORS
        
        audio.addEventListener('canplaythrough', async () => {
            try {
                console.log(`Audio element loaded successfully: ${url}`);
                
                // Create a MediaElementAudioSourceNode
                const source = audioContext.createMediaElementSource(audio);
                
                // Create an offline context to capture the audio
                const offlineContext = new OfflineAudioContext(1, Math.ceil(audio.duration * audioContext.sampleRate), audioContext.sampleRate);
                const offlineSource = offlineContext.createMediaElementSource(audio);
                offlineSource.connect(offlineContext.destination);
                
                // This approach has limitations due to security restrictions
                // Let's try a different approach using fetch with different headers
                
                throw new Error("MediaElementSource approach has CORS limitations, falling back");
                
            } catch (error) {
                console.log(`MediaElement approach failed, trying alternative: ${error.message}`);
                
                // Try fetch with different headers
                fetch(url, {
                    mode: 'cors',
                    credentials: 'omit',
                    headers: {
                        'Accept': 'audio/mpeg, audio/wav, audio/*',
                        'Cache-Control': 'no-cache'
                    }
                }).then(response => {
                    if (!response.ok) throw new Error(`HTTP ${response.status}`);
                    return response.arrayBuffer();
                }).then(arrayBuffer => {
                    return audioContext.decodeAudioData(arrayBuffer);
                }).then(audioBuffer => {
                    console.log(`Alternative fetch method succeeded for ${url}`);
                    resolve(audioBuffer);
                }).catch(fetchError => {
                    console.error(`Alternative fetch also failed for ${url}:`, fetchError);
                    reject(fetchError);
                });
            }
        });
        
        audio.addEventListener('error', (error) => {
            console.error(`Audio element error for ${url}:`, error);
            reject(new Error(`Audio element failed to load: ${url}`));
        });
        
        // Set a timeout to prevent hanging
        setTimeout(() => {
            reject(new Error(`Timeout loading audio: ${url}`));
        }, 10000);
        
        audio.src = url;
        audio.load();
    });
}


/**
 * Generates a downloadable WebM video file from a YTP script.
 * @param {object} ytp The full YTP record from the database.
 */
async function generateVideoFile(ytp) {
    console.log("Starting video file generation for:", ytp.prompt);
    
    try {
        // 1. Setup Canvas for rendering
        const canvas = document.createElement('canvas');
        // Ensure player container is not hidden to get its dimensions
        const wasHidden = playerContainer.classList.contains('hidden');
        if (wasHidden) {
           playerContainer.classList.remove('hidden');
        }
        
        const playerRect = playerContainer.getBoundingClientRect();

        if(wasHidden) {
            playerContainer.classList.add('hidden');
        }

        canvas.width = playerRect.width > 0 ? playerRect.width : 640;
        canvas.height = playerRect.height > 0 ? playerRect.height : 360;
        const ctx = canvas.getContext('2d');
        
        console.log(`Canvas setup: ${canvas.width}x${canvas.height}`);

        // 2. Setup Audio Context and Destination with enhanced configuration
        let audioContext;
        let audioDestination;
        let audioStream = null;
        let audioSetupSuccess = false;

        try {
            console.log("Setting up enhanced audio context and destination...");
            
            // Create audio context with specific sample rate for better compatibility
            audioContext = new (window.AudioContext || window.webkitAudioContext)({
                sampleRate: 44100,
                latencyHint: 'interactive'
            });
            console.log(`AudioContext created: sampleRate=${audioContext.sampleRate}, state=${audioContext.state}`);
            
            // Resume audio context if suspended
            if (audioContext.state === 'suspended') {
                await audioContext.resume();
                console.log("AudioContext resumed");
            }
            
            // Create a master gain node for better audio control
            const masterGain = audioContext.createGain();
            masterGain.gain.value = 1.0;
            
            // Create destination for capturing audio
            audioDestination = audioContext.createMediaStreamDestination();
            masterGain.connect(audioDestination);
            
            // Also connect to speakers for monitoring
            masterGain.connect(audioContext.destination);
            
            audioStream = audioDestination.stream;
            console.log(`Enhanced audio destination created with ${audioStream.getAudioTracks().length} audio tracks`);
            
            // Verify audio track properties
            const audioTracks = audioStream.getAudioTracks();
            if (audioTracks.length > 0) {
                const track = audioTracks[0];
                console.log(`Audio track details: enabled=${track.enabled}, readyState=${track.readyState}, kind=${track.kind}`);
                const settings = track.getSettings();
                console.log(`Audio track settings:`, settings);
            }
            
            audioSetupSuccess = true;
            
        } catch (error) {
            console.error("Enhanced audio setup failed:", error);
            console.log("Proceeding with video-only generation");
        }

        // 3. Setup MediaRecorder with enhanced options
        const chunks = [];
        const videoStream = canvas.captureStream(30); // 30 FPS
        console.log("Canvas and video stream prepared.");

        // 4. Combine streams and start recording with better configuration
        const videoTracks = videoStream.getVideoTracks();
        const audioTracks = audioSetupSuccess && audioStream ? audioStream.getAudioTracks() : [];
        console.log(`Combining streams: ${videoTracks.length} video track(s), ${audioTracks.length} audio track(s).`);

        const combinedStream = new MediaStream([...videoTracks, ...audioTracks]);
        console.log(`Combined stream created with ${combinedStream.getTracks().length} total tracks`);
        
        // Log detailed track information
        combinedStream.getTracks().forEach((track, index) => {
            console.log(`Track ${index}: kind=${track.kind}, enabled=${track.enabled}, readyState=${track.readyState}`);
            if (track.kind === 'audio') {
                const settings = track.getSettings();
                console.log(`Audio track ${index} settings:`, settings);
            }
        });
        
        // Enhanced MediaRecorder configuration
        const mimeTypes = [
            'video/webm; codecs=vp8,opus',
            'video/webm; codecs=vp9,opus', 
            'video/webm; codecs=h264,aac',
            'video/webm; codecs=vp8',
            'video/webm'
        ];
        
        let selectedMimeType = null;
        for (const mimeType of mimeTypes) {
            if (MediaRecorder.isTypeSupported(mimeType)) {
                selectedMimeType = mimeType;
                console.log(`Using MIME type: ${mimeType}`);
                break;
            }
        }
        
        if (!selectedMimeType) {
            throw new Error("No supported MIME type found for MediaRecorder");
        }
        
        const recorderOptions = { 
            mimeType: selectedMimeType,
            videoBitsPerSecond: 2500000, // 2.5 Mbps
        };
        
        // Only add audio bitrate if we have audio
        if (audioSetupSuccess && audioTracks.length > 0) {
            recorderOptions.audioBitsPerSecond = 128000; // 128 kbps
        }
        
        console.log("MediaRecorder options:", recorderOptions);
        
        const recorder = new MediaRecorder(combinedStream, recorderOptions);
        
        recorder.ondataavailable = e => {
            if (e.data.size > 0) {
                chunks.push(e.data);
                console.log(`Data chunk received: ${e.data.size} bytes, type: ${e.data.type}`);
            }
        };

        recorder.onstop = () => {
            console.log("MediaRecorder stopped. Creating blob...");
            const blob = new Blob(chunks, { type: selectedMimeType });
            console.log(`Final blob created: ${blob.size} bytes, type: ${blob.type}`);
            
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const safePrompt = (ytp.prompt || 'ytp').substring(0, 30).replace(/[^a-z0-9]/gi, '_').toLowerCase();
            a.download = `${safePrompt}.webm`;
            document.body.appendChild(a);
            a.click();
            URL.revokeObjectURL(url);
            a.remove();
            
            // Cleanup audio context
            if (audioContext && audioContext.state !== 'closed') {
                audioContext.close().then(() => {
                    console.log("AudioContext closed successfully");
                }).catch(err => {
                    console.error("Error closing AudioContext:", err);
                });
            }
            console.log("Download triggered and resources cleaned up.");
        };

        recorder.onerror = (event) => {
            console.error("MediaRecorder error:", event.error);
        };

        recorder.onstart = () => {
            console.log("MediaRecorder started successfully");
        };

        console.log("Starting MediaRecorder...");
        recorder.start(100); // Collect data every 100ms for smoother recording
        console.log("MediaRecorder started with options:", recorder.mimeType);
        
        // 5. Render video content to canvas with enhanced audio playback
        if (audioSetupSuccess) {
            console.log("Starting render with audio...");
            await renderYTPtoCanvas(ytp.script, ctx, canvas.width, canvas.height, audioContext, audioDestination);
        } else {
            console.log("Starting render without audio (fallback)...");
            await renderYTPtoCanvas(ytp.script, ctx, canvas.width, canvas.height, null, null);
        }
        
        // 6. Stop recording and trigger download
        console.log("Stopping MediaRecorder after render completion...");
        recorder.stop();
        
        // Stop all tracks to free resources
        combinedStream.getTracks().forEach(track => {
            track.stop();
            console.log(`Stopped track: ${track.kind}`);
        });
        
    } catch (error) {
        console.error("Video generation failed:", error);
        console.error("Error stack:", error.stack);
        throw error;
    }
}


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

        // --- Step 1: Generate Script ---
        const script = await generateScript(userPrompt, characterPrompt);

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
        // Refresh gallery data when switching to it
        renderGallery(room.collection('ytp_v1').getList());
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

async function playYTP(script) {
    stage.innerHTML = ''; // Clear previous YTP

    // Make sure player is visible
    playerContainer.classList.remove('hidden');
    hideError();
    setLoading(true, 'Playing YTP...');
    
    let animationFrameId = null; // To control the animation loop

    for (const scene of script.scenes) {
        // Set background
        stage.style.backgroundImage = `url(${scene.background_url})`;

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
    }
    
    // Final scene clear
    stage.innerHTML = '';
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

        const buttonGroup = document.createElement('div');
        buttonGroup.className = 'button-group';

        const replayButton = document.createElement('button');
        replayButton.textContent = 'Replay';
        replayButton.className = 'card-btn replay-btn';
        replayButton.onclick = async () => {
            // Switch to generator view to show the player
            switchView('generator');
            await playYTP(ytp.script);
        };
        
        const downloadButton = document.createElement('button');
        downloadButton.textContent = 'Download';
        downloadButton.className = 'card-btn download-btn';
        downloadButton.onclick = async (e) => {
            const btn = e.target;
            const originalText = btn.textContent;
            btn.disabled = true;
            btn.textContent = 'Generating...';
            // Switch to generator view to show a coherent loading state
            switchView('generator');
            setLoading(true, `Preparing video for "${ytp.prompt.slice(0,30)}..."`);
            playerContainer.classList.add('hidden');
            hideError();
            try {
                await generateVideoFile(ytp);
            } catch (err) {
                console.error("Video generation failed", err);
                showError(`Failed to generate video: ${err.message}`);
            } finally {
                setLoading(false);
                btn.disabled = false;
                btn.textContent = originalText;
                // Switch back to gallery after download attempt
                switchView('gallery');
            }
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
    room.collection('ytp_v1').subscribe(renderGallery);
});