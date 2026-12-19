const openBtn = document.getElementById('open-btn');
const backBtn = document.getElementById('back-btn');
const introSection = document.getElementById('intro-section');
const messageSection = document.getElementById('message-section');
const snowContainer = document.querySelector('.snow-container');

const musicBtn = document.getElementById('music-btn');
const musicStatus = document.getElementById('music-status');
const bgMusic = document.getElementById('bg-music');

const vinylBtn = document.getElementById('vinyl-btn');
const messagePlaylistBtn = document.getElementById('message-playlist-btn');
const vinylModal = document.getElementById('vinyl-modal');
const closeVinylBtn = document.getElementById('close-vinyl-btn');
const vinylPlayBtn = document.getElementById('vinyl-play-btn');
const vinylStateTag = document.getElementById('vinyl-state-tag');

const prevBtn = document.getElementById('mp-prev-btn');
const nextBtn = document.getElementById('mp-next-btn');
const queueList = document.querySelector('.mp-queue-list');
const queueRows = Array.from(document.querySelectorAll('.mp-queue-row'));

const mpTopSong = document.getElementById('mp-top-song');
const mpTrackNum = document.getElementById('mp-track-num');
const mpCenterTitle = document.getElementById('mp-center-title');
const mpCenterArtist = document.getElementById('mp-center-artist');
const mpBottomTitle = document.getElementById('mp-bottom-title');

const snowGlyphs = ['❄', '❅', '❆'];
let currentTrackIndex = 0;

function getActiveTrack() {
    const row = queueRows[currentTrackIndex];
    return {
        title: (row && row.dataset.title) || 'Those Eyes',
        artist: (row && row.dataset.artist) || 'New West • For Zazaa ♡',
        src: (row && row.dataset.src) || 'song1.mp3'
    };
}

function setAudioStatus(tagText, statusText) {
    if (vinylStateTag && tagText) {
        vinylStateTag.textContent = tagText;
    }
    if (musicStatus && statusText) {
        musicStatus.textContent = statusText;
    }
}

function syncPlayerUI() {
    if (!bgMusic) return;
    const isPlaying = !bgMusic.paused;
    const { title } = getActiveTrack();

    if (musicBtn) {
        musicBtn.classList.toggle('playing', isPlaying);
        musicBtn.textContent = isPlaying ? '⏸' : '🎵';
    }

    if (vinylPlayBtn) {
        vinylPlayBtn.textContent = isPlaying ? '⏸' : '▶';
    }

    if (bgMusic.error) {
        setAudioStatus('Audio Error', `Hindi ma-play ang audio (${title})`);
        return;
    }

    if (isPlaying) {
        const dur = Number.isFinite(bgMusic.duration) && bgMusic.duration > 0
            ? ` • ${Math.floor(bgMusic.duration)}s`
            : '';
        setAudioStatus(`Playing ♪${dur}`, `Now Playing: ${title}`);
    } else if (vinylStateTag && !vinylStateTag.textContent.startsWith('Missing') && !vinylStateTag.textContent.startsWith('Audio')) {
        setAudioStatus('Paused', `Paused: ${title}`);
    }
}

async function loadAndPlayTrack(index, shouldPlay = true) {
    if (!bgMusic || queueRows.length === 0) return;

    currentTrackIndex = ((index % queueRows.length) + queueRows.length) % queueRows.length;
    const row = queueRows[currentTrackIndex];

    queueRows.forEach((item, idx) => {
        item.classList.toggle('active', idx === currentTrackIndex);
    });

    const title = row.dataset.title || `Song ${currentTrackIndex + 1}`;
    const artist = row.dataset.artist || 'For Zazaa ♡';
    const src = row.dataset.src;

    if (mpTopSong) mpTopSong.textContent = `${title} • ${artist}`;
    if (mpTrackNum) mpTrackNum.textContent = `#0${currentTrackIndex + 1} • Merry Christmas, Zazaa`;
    if (mpCenterTitle) mpCenterTitle.textContent = title;
    if (mpCenterArtist) mpCenterArtist.textContent = artist;
    if (mpBottomTitle) mpBottomTitle.textContent = title;

    if (src) {
        bgMusic.setAttribute('src', src);
        bgMusic.muted = false;
        bgMusic.volume = 1;
        bgMusic.load();
    }

    if (shouldPlay) {
        try {
            await bgMusic.play();
            syncPlayerUI();
        } catch (err) {
            setAudioStatus(`Missing/Blocked ${src}`, `Check file ${src} o i-click ulit ang Play: ${title}`);
        }
    } else {
        syncPlayerUI();
    }
}

async function toggleMusic() {
    if (!bgMusic) return;

    const { title, src } = getActiveTrack();

    if (!bgMusic.getAttribute('src') && src) {
        bgMusic.setAttribute('src', src);
        bgMusic.load();
    }

    bgMusic.muted = false;
    bgMusic.volume = 1;

    if (bgMusic.paused) {
        try {
            await bgMusic.play();
            syncPlayerUI();
        } catch (err) {
            setAudioStatus(`Missing/Blocked ${src}`, `Check file ${src} o i-click ulit ang Play: ${title}`);
        }
    } else {
        bgMusic.pause();
        setAudioStatus('Paused', `Paused: ${title}`);
        syncPlayerUI();
    }
}

if (musicBtn) {
    musicBtn.addEventListener('click', toggleMusic);
}

if (openBtn && introSection && messageSection) {
    openBtn.addEventListener('click', async () => {
        introSection.classList.add('hidden');
        messageSection.classList.remove('hidden');
        messageSection.classList.add('fade-in');

        if (bgMusic && bgMusic.paused) {
            try {
                bgMusic.muted = false;
                bgMusic.volume = 1;
                await bgMusic.play();
                syncPlayerUI();
            } catch (err) {
                // Tahimik lang kung hindi pa pinapayagan ng browser
            }
        }
    });
}

if (backBtn && introSection && messageSection) {
    backBtn.addEventListener('click', () => {
        messageSection.classList.add('hidden');
        messageSection.classList.remove('fade-in');
        introSection.classList.remove('hidden');
        introSection.classList.add('fade-in');
    });
}

if (vinylBtn && vinylModal) {
    vinylBtn.addEventListener('click', () => {
        vinylModal.classList.remove('hidden');
        syncPlayerUI();
    });
}

if (messagePlaylistBtn && vinylModal) {
    messagePlaylistBtn.addEventListener('click', () => {
        vinylModal.classList.remove('hidden');
        syncPlayerUI();
    });
}

if (closeVinylBtn && vinylModal) {
    closeVinylBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        vinylModal.classList.add('hidden');
    });

    vinylModal.addEventListener('click', (e) => {
        if (e.target === vinylModal) {
            vinylModal.classList.add('hidden');
        }
    });
}

if (vinylPlayBtn) {
    vinylPlayBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMusic();
    });
}

if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        loadAndPlayTrack(currentTrackIndex - 1, true);
    });
}

if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        loadAndPlayTrack(currentTrackIndex + 1, true);
    });
}

if (queueList) {
    queueList.addEventListener('click', (e) => {
        const clickedRow = e.target.closest('.mp-queue-row');
        if (!clickedRow) return;
        const idx = queueRows.indexOf(clickedRow);
        if (idx !== -1) {
            loadAndPlayTrack(idx, true);
        }
    });
}

if (bgMusic) {
    bgMusic.addEventListener('loadedmetadata', syncPlayerUI);
    bgMusic.addEventListener('play', syncPlayerUI);
    bgMusic.addEventListener('pause', syncPlayerUI);
    bgMusic.addEventListener('error', () => {
        const { title, src } = getActiveTrack();
        setAudioStatus('Audio Error', `Hindi mabasa ang ${src} (${title})`);
    });
    bgMusic.addEventListener('ended', () => {
        loadAndPlayTrack(currentTrackIndex + 1, true);
    });
}

function createSnowflake() {
    if (!snowContainer) return;

    const snow = document.createElement('div');
    snow.classList.add('snowflake');
    snow.textContent = snowGlyphs[Math.floor(Math.random() * snowGlyphs.length)];
    snow.style.left = `${Math.random() * 100}vw`;

    const duration = Math.random() * 3.5 + 3;
    snow.style.animationDuration = `${duration}s`;
    snow.style.opacity = (Math.random() * 0.65 + 0.35).toFixed(2);
    snow.style.fontSize = `${Math.random() * 14 + 12}px`;

    snowContainer.appendChild(snow);

    setTimeout(() => {
        snow.remove();
    }, duration * 1000 + 200);
}

setInterval(createSnowflake, 160);