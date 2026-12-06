// world.js: the game state and the puzzle — every hotspot, every item, every line of
// dialogue, and the rules that move the story from dusk to closing time.
//
// The story: Pak Darma runs a roadside coffee stall at dusk. Bu Sari, his last customer,
// wants one cup of the special kopi senja before she goes home, and the stall lamp must be
// lit before dark. The kettle is empty of the special beans, the drawer holding them is
// locked, and the key is asleep under the cat. Solve it in story order: wake the cat,
// unlock the drawer, brew the coffee, serve it, light the lamp.

import { HOTSPOT_ORDER } from './config.js';
import { say } from './dialogue.js';
import {
  playDenied,
  playMeow,
  playPickup,
  playPour,
  playRadioTune,
  playServe,
  playUnlock,
  playWinChime,
} from './audio.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

export const ITEM_KEY = 'kunci';
export const ITEM_COFFEE = 'kopi';
export const ITEM_CUP = 'cangkir';
export const ITEM_MELATI = 'melati';

// Where each hotspot lives on the 1280x720 canvas (circle centre + radius, scene area).
export const HOTSPOTS = {
  ceret: { x: 250, y: 300, r: 62, label: 'Ceret di atas kompor' },
  radio: { x: 565, y: 210, r: 52, label: 'Radio tua' },
  kucing: { x: 1050, y: 400, r: 58, label: 'Kucing tidur di kursi' },
  laci: { x: 700, y: 430, r: 55, label: 'Laci terkunci' },
  lampu: { x: 640, y: 92, r: 55, label: 'Lampu gantung' },
  pelanggan: { x: 1120, y: 300, r: 70, label: 'Bu Sari, pelanggan terakhir' },
  darma: { x: 470, y: 330, r: 75, label: 'Pak Darma, pemilik warung' },
};

export const ITEMS = {
  [ITEM_KEY]: { id: ITEM_KEY, name: 'Kunci Laci', hint: 'Kunci kecil berkarat, hangat dari bawah kucing.' },
  [ITEM_COFFEE]: { id: ITEM_COFFEE, name: 'Kopi Spesial', hint: 'Bungkus kopi arabika pilihan, harumnya khas.' },
  [ITEM_CUP]: { id: ITEM_CUP, name: 'Kopi Senja', hint: 'Secangkir kopi tubruk panas, mengepul.' },
  [ITEM_MELATI]: { id: ITEM_MELATI, name: 'Melati', hint: 'Sekuntum melati dari Bu Sari, tanda terima kasih.' },
};

export function createWorld() {
  return {
    screen: SCREEN_TITLE,
    dialogue: null, // set by the game in main.js via createDialogue()
    flags: {
      radioOn: false,
      catMoved: false,
      drawerOpen: false,
      brewed: false,
      served: false,
      lampLit: false,
      greeted: false,
    },
    inventory: [], // item ids, in the order they were picked up
    selectedItem: null,
    hovered: null,
    focusedIndex: -1, // keyboard focus into HOTSPOT_ORDER; -1 means none
    catNaps: 0,
    time: 0, // seconds since play started, drives the sunset animation
    winAt: 0,
  };
}

export function startPlay(world) {
  world.screen = SCREEN_PLAY;
  world.time = 0;
  if (!world.flags.greeted) {
    world.flags.greeted = true;
    say(
      world.dialogue,
      'Pak Darma',
      'Senja sudah turun... Bu Sari, pelanggan terakhirku, ingin secangkir Kopi Senja sebelum pulang. Tapi laci kopinya terkunci.',
    );
  }
}

export function hasItem(world, id) {
  return world.inventory.includes(id);
}

export function giveItem(world, id) {
  if (!hasItem(world, id)) world.inventory.push(id);
  playPickup();
}

export function takeItem(world, id) {
  const index = world.inventory.indexOf(id);
  if (index !== -1) world.inventory.splice(index, 1);
  if (world.selectedItem === id) world.selectedItem = null;
}

export function selectItem(world, id) {
  world.selectedItem = world.selectedItem === id ? null : id;
}

/** The one-line objective the player always sees at the top of the scene. */
export function currentObjective(world) {
  const f = world.flags;
  if (f.served && !f.lampLit) return 'Sajikan sudah. Sekarang nyalakan lampu warung sebelum gelap.';
  if (f.served) return 'Warung siap tutup. Senja yang hangat.';
  if (f.brewed) return 'Kopi Senja sudah diseduh. Antar ke Bu Sari.';
  if (f.drawerOpen) return 'Kopi spesial sudah di tangan. Seduh di ceret.';
  if (f.catMoved) return 'Kunci laci ditemukan. Buka lacinya.';
  return 'Cari kunci laci — mungkin si kucing tahu di mana.';
}

/** Which hotspot, if any, contains point (x, y). Hotspots are circles in scene space. */
export function hotspotAt(x, y) {
  for (const id of HOTSPOT_ORDER) {
    const spot = HOTSPOTS[id];
    const dx = x - spot.x;
    const dy = y - spot.y;
    if (dx * dx + dy * dy <= spot.r * spot.r) return id;
  }
  return null;
}

/**
 * The heart of the game: what happens when the player clicks a hotspot. Every branch
 * answers at once (criterion 3: walking and using answer immediately) and either moves
 * the story forward or tells the player, in character, why it cannot yet.
 */
export function activateHotspot(world, id) {
  const f = world.flags;
  const dialogue = world.dialogue;
  switch (id) {
    case 'ceret': {
      if (f.brewed) {
        say(dialogue, 'Pak Darma', 'Ceretnya masih panas. Kopi Senja sudah siap di cangkir.');
        return;
      }
      if (hasItem(world, ITEM_COFFEE)) {
        takeItem(world, ITEM_COFFEE);
        giveItem(world, ITEM_CUP);
        f.brewed = true;
        playPour();
        say(dialogue, 'Pak Darma', 'Air mendidih... kopi dituang... Hmm, harumnya! Secangkir Kopi Senja sudah jadi.');
        return;
      }
      playDenied();
      say(dialogue, 'Pak Darma', 'Ceretnya mendidih, tapi kopi spesialnya masih di dalam laci yang terkunci.');
      return;
    }
    case 'radio': {
      if (!f.radioOn) {
        f.radioOn = true;
        playRadioTune();
        say(dialogue, 'Radio', '♪ ...lagu keroncong mengalun pelan dari radio tua itu... ♪');
        return;
      }
      f.radioOn = false;
      say(dialogue, 'Pak Darma', 'Radionya kumatikan dulu. Senja begini enaknya hening sebentar.');
      return;
    }
    case 'kucing': {
      if (!f.catMoved) {
        f.catMoved = true;
        world.catNaps += 1;
        playMeow();
        giveItem(world, ITEM_KEY);
        say(dialogue, 'Mochi si kucing', 'Meong! ...Mochi bergeser malas, dan di bawahnya ada Kunci Laci. Kau mengambilnya pelan-pelan.');
        return;
      }
      world.catNaps += 1;
      playMeow();
      if (world.catNaps % 3 === 0) {
        say(dialogue, 'Mochi si kucing', 'Mrrrp. Mochi menatapmu: "Sudah, sudah. Kopinya jangan lupa."');
      } else {
        say(dialogue, 'Mochi si kucing', 'Meong. Mochi kembali tidur, ekornya bergerak pelan.');
      }
      return;
    }
    case 'laci': {
      if (f.drawerOpen) {
        say(dialogue, 'Pak Darma', 'Lacinya sudah terbuka. Kopi spesialnya sudah kau ambil.');
        return;
      }
      if (hasItem(world, ITEM_KEY)) {
        // The key stays with Pak Darma — it is his stall's key, after all — and the
        // drawer opens to reveal the special coffee.
        f.drawerOpen = true;
        giveItem(world, ITEM_COFFEE);
        playUnlock();
        say(dialogue, 'Pak Darma', 'Klik! Laci terbuka — di dalamnya bungkus Kopi Spesial, masih tersegel rapi.');
        return;
      }
      playDenied();
      say(dialogue, 'Pak Darma', 'Laci terkunci. Kuncinya entah di mana... Mochi tidur di kursi itu dari tadi.');
      return;
    }
    case 'lampu': {
      if (f.lampLit) {
        say(dialogue, 'Pak Darma', 'Lampu sudah menyala, hangat seperti senja itu sendiri.');
        return;
      }
      if (!f.served) {
        playDenied();
        say(dialogue, 'Pak Darma', 'Nanti dulu — layani Bu Sari dulu, baru lampu dinyalakan.');
        return;
      }
      f.lampLit = true;
      playWinChime();
      say(dialogue, 'Pak Darma', 'Klik... lampu warung menyala. Senja pun resmi menjadi malam yang hangat.');
      world.winAt = world.time + 1.6;
      return;
    }
    case 'pelanggan': {
      if (f.served) {
        say(dialogue, 'Bu Sari', 'Kopinya nikmat sekali, Pak. Terima kasih... Besok saya mampir lagi, ya.');
        return;
      }
      if (hasItem(world, ITEM_CUP)) {
        takeItem(world, ITEM_CUP);
        f.served = true;
        giveItem(world, ITEM_MELATI);
        playServe();
        say(dialogue, 'Bu Sari', 'Ahh... Kopi Senja! Pas sekali. Pulang pun jadi tidak terburu-buru. Ini, melati untuk warungmu, Pak — terima kasih.');
        return;
      }
      if (f.brewed) {
        say(dialogue, 'Bu Sari', 'Kopinya sudah diseduh? Cepat, Pak, sebelum dingin...');
        return;
      }
      say(dialogue, 'Bu Sari', 'Pak Darma, saya mau Kopi Senja yang spesial itu... Saya tunggu, ya. Jangan lama-lama.');
      return;
    }
    case 'darma': {
      if (f.served && !f.lampLit) {
        say(dialogue, 'Pak Darma', 'Bu Sari sudah senang. Tinggal satu: nyalakan lampu gantung itu.');
        return;
      }
      if (f.brewed) {
        say(dialogue, 'Pak Darma', 'Kopi sudah jadi. Antar ke Bu Sari, biar hangatnya sampai ke hati.');
        return;
      }
      if (f.drawerOpen) {
        say(dialogue, 'Pak Darma', 'Kopi spesial ada di tanganmu. Seduh di ceret, airnya sudah mendidih.');
        return;
      }
      if (f.catMoved) {
        say(dialogue, 'Pak Darma', 'Kuncinya ketemu! Buka laci di bawah etalase itu.');
        return;
      }
      say(dialogue, 'Pak Darma', 'Laci kopi terkunci, kuncinya hilang. Coba tanya Mochi... kucing itu tidur di kursi sejak sore.');
      return;
    }
    default:
      return;
  }
}

/** Advance the clock; the win screen opens a moment after the lamp is lit. */
export function updateWorld(world, dtSeconds) {
  world.time += dtSeconds;
  if (world.flags.lampLit && world.screen === SCREEN_PLAY && world.winAt > 0 && world.time >= world.winAt) {
    world.screen = SCREEN_WIN;
  }
}
