const UserSettings = {
    // DO NOT FORGET TO INCREMENT FOR BREAKING CHANGES
    version: 1,

    title: 'NSHS Schedule',
    use24h: false,
    useColors: true,
    showTimes: true,
    showNumbers: true,
    invert: false,
    north: false,
    affirmation: 'Semester 1',
};

const BlockSettings = {
    // DO NOT FORGET TO INCREMENT FOR BREAKING CHANGES
    version: 2,

    A1: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 1,
        customColor: '#ff0000',
    },
    A2: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 1,
        customColor: '#ff0000',
    },
    A3: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 1,
        customColor: '#ff0000',
    },
    B1: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 2,
        customColor: '#ff0000',
    },
    B2: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 2,
        customColor: '#ff0000',
    },
    B3: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 2,
        customColor: '#ff0000',
    },
    C1: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 3,
        customColor: '#ff0000',
    },
    C2: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 3,
        customColor: '#ff0000',
    },
    C3: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 3,
        customColor: '#ff0000',
    },
    D1: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 4,
        customColor: '#ff0000',
    },
    D2: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 4,
        customColor: '#ff0000',
    },
    D3: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 4,
        customColor: '#ff0000',
    },
    E1: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 5,
        customColor: '#ff0000',
    },
    E2: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 5,
        customColor: '#ff0000',
    },
    E3: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 5,
        customColor: '#ff0000',
    },
    F1: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 6,
        customColor: '#ff0000',
    },
    F2: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 6,
        customColor: '#ff0000',
    },
    F3: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 6,
        customColor: '#ff0000',
    },
    G1: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 7,
        customColor: '#ff0000',
    },
    G2: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 7,
        customColor: '#ff0000',
    },
    G3: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 7,
        customColor: '#ff0000',
    },
    Advisory: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 9,
        customColor: '#ff0000',
    },
    Lion: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 10,
        customColor: '#ff0000',
    },
    WIN: {
        hasClass: true,
        class: '',
        room: '',
        teacher: '',
        lunch: 3,
        color: 8,
        customColor: '#ff0000',
    },
};

// The schedule is also kept in the URL hash, so the page's link shares it.
// Opening someone else's link shows their schedule without overwriting yours.
let viewingShared = false;

// Links only store what differs from these defaults
const DefaultUserSettings = JSON.parse(JSON.stringify(UserSettings));
const DefaultBlockSettings = JSON.parse(JSON.stringify(BlockSettings));
const blockNames = Object.keys(BlockSettings).filter(
    (name) => name !== 'version',
);

// Links store A2 and A3 as changes from A1 and A2, which they usually repeat
function linkBase(name) {
    return /^[A-G][23]$/.test(name)
        ? BlockSettings[`${name[0]}${name[1] - 1}`]
        : DefaultBlockSettings[name];
}

function encodeSchedule() {
    const changes = (settings, base) =>
        Object.fromEntries(
            Object.keys(base)
                .filter((key) => settings[key] !== base[key])
                .map((key) => [key, settings[key]]),
        );
    const blocks = {};
    for (const name of blockNames) {
        const blockChanges = changes(BlockSettings[name], linkBase(name));
        if (Object.keys(blockChanges).length > 0) {
            blocks[name] = blockChanges;
        }
    }
    const json = JSON.stringify([
        changes(UserSettings, DefaultUserSettings),
        blocks,
    ]);
    return btoa(String.fromCharCode(...new TextEncoder().encode(json)));
}

function decodeSchedule(hash) {
    const [user, blocks] = JSON.parse(
        new TextDecoder().decode(
            Uint8Array.from(atob(hash), (c) => c.charCodeAt(0)),
        ),
    );
    Object.assign(UserSettings, DefaultUserSettings, user);
    for (const name of blockNames) {
        BlockSettings[name] = { ...linkBase(name), ...blocks[name] };
    }
}

function saveData() {
    history.replaceState(null, '', `#${encodeSchedule()}`);

    if (!viewingShared) {
        localStorage.setItem('user', JSON.stringify(UserSettings));
        localStorage.setItem('block', JSON.stringify(BlockSettings));
    }
}

function loadData() {
    try {
        const parsedUser = JSON.parse(localStorage.getItem('user'));
        const parsedBlock = JSON.parse(localStorage.getItem('block'));

        if (
            parsedUser?.version &&
            parsedUser?.version === UserSettings.version
        ) {
            Object.assign(UserSettings, parsedUser);
        }
        if (
            parsedBlock?.version &&
            parsedBlock?.version === BlockSettings.version
        ) {
            Object.assign(BlockSettings, parsedBlock);
        }

        const hash = location.hash.slice(1);
        if (hash && hash !== encodeSchedule()) {
            // Set first so a broken link can't overwrite the saved schedule
            viewingShared = true;
            decodeSchedule(hash);
        }
    } catch (e) {
        console.error('Error reading from storage', e);
    }
}

function resetData() {
    localStorage.removeItem('user');
    localStorage.removeItem('block');
    history.replaceState(null, '', location.pathname);
}

loadData();
saveData();

// Opening another shared link in this tab only changes the hash
window.addEventListener('hashchange', () => location.reload());
