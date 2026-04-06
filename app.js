console.log("CORE App Loaded");

const heroOverlay = document.querySelector('.hero-overlay');
const heroImg = document.querySelector('.hero-img');
const hero = document.querySelector('.hero');
const canUseHeroEffects = Boolean(hero && heroOverlay);
const canPlayHomepageWelcome = canUseHeroEffects && document.body.classList.contains('home-page');

let mouseX = 0;
let mouseY = 0;
let scrollY = 0;

if (canUseHeroEffects) {
    hero.addEventListener('mousemove', (e) => {
        const rect = hero.getBoundingClientRect();
        mouseX = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
        mouseY = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
        update3DTransform();
    });

    hero.addEventListener('mouseleave', () => {
        mouseX = 0;
        mouseY = 0;
        update3DTransform();
    });
    window.addEventListener('scroll', () => {
        scrollY = window.scrollY;
        update3DTransform();
    });
}

function update3DTransform() {
    if (!canUseHeroEffects) {
        return;
    }

    const windowHeight = window.innerHeight;
    const scrollProgress = Math.min(scrollY / windowHeight, 1);

    const scrollRotateX = scrollProgress * 12;
    const scrollRotateY = scrollProgress * 5;
    const scrollTranslateZ = -scrollProgress * 90;

    const mouseRotateY = mouseX * 4;
    const mouseRotateX = -mouseY * 4;
    const mouseTranslateZ = Math.abs(mouseX) * 12 + Math.abs(mouseY) * 12;

    const totalRotateX = scrollRotateX + mouseRotateX;
    const totalRotateY = scrollRotateY + mouseRotateY;
    const totalTranslateZ = scrollTranslateZ - mouseTranslateZ;

    heroOverlay.style.transform = `translate(-50%, -50%) scale(${1.01 + scrollProgress * 0.01}) rotateX(${totalRotateX}deg) rotateY(${totalRotateY}deg) translateZ(${totalTranslateZ}px)`;

    if (heroImg) {
        heroImg.style.transform = `translateY(${scrollY * 0.25}px) scale(${1 + scrollProgress * 0.08})`;
    }

    heroOverlay.style.opacity = Math.max(0.84, 1 - scrollProgress * 0.18);
    heroOverlay.style.filter = 'none';
}

const originalContent = heroOverlay ? heroOverlay.innerHTML : '';
if (heroOverlay) {
    heroOverlay.innerHTML = `
        <div class="depth-layer depth-1"></div>
        <div class="depth-layer depth-2"></div>
        <div class="depth-layer depth-3"></div>
    ` + originalContent;
}

const depthLayers = document.querySelectorAll('.depth-layer');
depthLayers.forEach((layer, index) => {
    layer.style.position = 'absolute';
    layer.style.top = '0';
    layer.style.left = '0';
    layer.style.width = '100%';
    layer.style.height = '100%';
    layer.style.background = `radial-gradient(circle at ${30 + index * 20}% ${20 + index * 15}%, rgba(211, 168, 95, ${0.08 - index * 0.015}), transparent 25%)`;
    layer.style.opacity = 0.2 - index * 0.05;
    layer.style.pointerEvents = 'none';
    layer.style.transform = `translateZ(${8 + index * 4}px)`;
});

function findPreferredFemaleVoice(voices) {
    const preferredNames = ['zira', 'susan', 'aria', 'samantha', 'victoria', 'karen', 'moira', 'ava'];

    return voices.find((voice) => {
        const name = `${voice.name} ${voice.voiceURI}`.toLowerCase();
        return preferredNames.some((keyword) => name.includes(keyword));
    }) || null;
}

function speakWelcome() {
    if (!('speechSynthesis' in window)) {
        return;
    }

    const synth = window.speechSynthesis;
    const welcomeMessage = new SpeechSynthesisUtterance('Hi partner! Welcome to Core!');
    const availableVoices = synth.getVoices();
    const selectedVoice = findPreferredFemaleVoice(availableVoices);

    if (selectedVoice) {
        welcomeMessage.voice = selectedVoice;
    }

    welcomeMessage.rate = 0.92;
    welcomeMessage.pitch = 1.15;
    welcomeMessage.volume = 0.78;

    synth.cancel();
    window.setTimeout(() => {
        synth.speak(welcomeMessage);
    }, 450);
}

let welcomePlayed = false;
function playWelcomeOnInteraction() {
    if (!welcomePlayed) {
        welcomePlayed = true;
        speakWelcome();

        if (hero) {
            hero.removeEventListener('mousemove', playWelcomeOnInteraction);
        }
        window.removeEventListener('scroll', playWelcomeOnInteraction);
    }
}

if (canPlayHomepageWelcome) {
    hero.addEventListener('mousemove', playWelcomeOnInteraction);
    window.addEventListener('scroll', playWelcomeOnInteraction);
}

if ('speechSynthesis' in window) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener('voiceschanged', () => {
        window.speechSynthesis.getVoices();
    }, { once: true });
}

function updateDepthLayers() {
    depthLayers.forEach((layer, index) => {
        const offset = index + 1;
        layer.style.transform = `translateZ(${8 + index * 4}px) rotateX(${scrollY * 0.012 * offset}deg) rotateY(${mouseX * 1.2 * offset}deg)`;
    });

    if (depthLayers.length > 0) {
        requestAnimationFrame(updateDepthLayers);
    }
}

if (canUseHeroEffects) {
    update3DTransform();
}

if (depthLayers.length > 0) {
    updateDepthLayers();
}
