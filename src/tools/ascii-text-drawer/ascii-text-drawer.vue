<script setup lang="ts">
import figlet from 'figlet';
import standardFont from 'figlet/fonts/Standard.flf?raw';
import { useDownloadFileFromBase64 } from '@/composable/downloadBase64';
import { textToBase64 } from '@/utils/base64';
import TextareaCopyable from '@/components/TextareaCopyable.vue';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const input = ref('ASCII art');
const spacing = ref<figlet.KerningMethods>('default');
const defaultFont = 'Standard';
const font = useStorage('ascii-text-drawer:font', defaultFont);
const width = useStorage('ascii-text-drawer:width', 80);
const fontStatus = ref<'ready' | 'loading' | 'unavailable'>('ready');
const loadedFonts = new Set([defaultFont]);

figlet.parseFont(defaultFont, standardFont);

const fonts = ['1Row', '3-D', '3D Diagonal', '3D-ASCII', '3x5', '4Max', '5 Line Oblique', 'AMC 3 Line', 'AMC 3 Liv1', 'AMC AAA01', 'AMC Neko', 'AMC Razor', 'AMC Razor2', 'AMC Slash', 'AMC Slider', 'AMC Thin', 'AMC Tubes', 'AMC Untitled', 'ANSI Shadow', 'ASCII New Roman', 'Acrobatic', 'Alligator', 'Alligator2', 'Alpha', 'Alphabet', 'Arrows', 'Avatar', 'B1FF', 'Banner', 'Banner3-D', 'Banner3', 'Banner4', 'Barbwire', 'Basic', 'Bear', 'Bell', 'Benjamin', 'Big Chief', 'Big Money-ne', 'Big Money-nw', 'Big Money-se', 'Big Money-sw', 'Big', 'Bigfig', 'Binary', 'Block', 'Blocks', 'Bloody', 'Bolger', 'Braced', 'Bright', 'Broadway KB', 'Broadway', 'Bubble', 'Bulbhead', 'Caligraphy', 'Caligraphy2', 'Calvin S', 'Cards', 'Catwalk', 'Chiseled', 'Chunky', 'Coinstak', 'Cola', 'Colossal', 'Computer', 'Contessa', 'Contrast', 'Cosmike', 'Crawford', 'Crawford2', 'Crazy', 'Cricket', 'Cursive', 'Cyberlarge', 'Cybermedium', 'Cybersmall', 'Cygnet', 'DANC4', 'DOS Rebel', 'DWhistled', 'Dancing Font', 'Decimal', 'Def Leppard', 'Delta Corps Priest 1', 'Diamond', 'Diet Cola', 'Digital', 'Doh', 'Doom', 'Dot Matrix', 'Double Shorts', 'Double', 'Dr Pepper', 'Efti Chess', 'Efti Font', 'Efti Italic', 'Efti Piti', 'Efti Robot', 'Efti Wall', 'Efti Water', 'Electronic', 'Elite', 'Epic', 'Fender', 'Filter', 'Fire Font-k', 'Fire Font-s', 'Flipped', 'Flower Power', 'Four Tops', 'Fraktur', 'Fun Face', 'Fun Faces', 'Fuzzy', 'Georgi16', 'Georgia11', 'Ghost', 'Ghoulish', 'Glenyn', 'Goofy', 'Gothic', 'Graceful', 'Gradient', 'Graffiti', 'Greek', 'Heart Left', 'Heart Right', 'Henry 3D', 'Hex', 'Hieroglyphs', 'Hollywood', 'Horizontal Left', 'Horizontal Right', 'ICL-1900', 'Impossible', 'Invita', 'Isometric1', 'Isometric2', 'Isometric3', 'Isometric4', 'Italic', 'Ivrit', 'JS Block Letters', 'JS Bracket Letters', 'JS Capital Curves', 'JS Cursive', 'JS Stick Letters', 'Jacky', 'Jazmine', 'Jerusalem', 'Katakana', 'Kban', 'Keyboard', 'Knob', 'Konto Slant', 'Konto', 'LCD', 'Larry 3D 2', 'Larry 3D', 'Lean', 'Letters', 'Lil Devil', 'Line Blocks', 'Linux', 'Lockergnome', 'Madrid', 'Marquee', 'Maxfour', 'Merlin1', 'Merlin2', 'Mike', 'Mini', 'Mirror', 'Mnemonic', 'Modular', 'Morse', 'Morse2', 'Moscow', 'Mshebrew210', 'Muzzle', 'NScript', 'NT Greek', 'NV Script', 'Nancyj-Fancy', 'Nancyj-Improved', 'Nancyj-Underlined', 'Nancyj', 'Nipples', 'O8', 'OS2', 'Octal', 'Ogre', 'Old Banner', 'Patorjk\'s Cheese', 'Patorjk-HeX', 'Pawp', 'Peaks Slant', 'Peaks', 'Pebbles', 'Pepper', 'Poison', 'Puffy', 'Puzzle', 'Pyramid', 'Rammstein', 'Rectangles', 'Red Phoenix', 'Relief', 'Relief2', 'Reverse', 'Roman', 'Rot13', 'Rotated', 'Rounded', 'Rowan Cap', 'Rozzo', 'Runic', 'Runyc', 'S Blood', 'SL Script', 'Santa Clara', 'Script', 'Serifcap', 'Shadow', 'Shimrod', 'Short', 'Slant Relief', 'Slant', 'Slide', 'Small Caps', 'Small Isometric1', 'Small Keyboard', 'Small Poison', 'Small Script', 'Small Shadow', 'Small Slant', 'Small Tengwar', 'Small', 'Soft', 'Speed', 'Spliff', 'Stacey', 'Stampate', 'Stampatello', 'Standard', 'Star Strips', 'Star Wars', 'Stellar', 'Stforek', 'Stick Letters', 'Stop', 'Straight', 'Stronger Than All', 'Sub-Zero', 'Swamp Land', 'Swan', 'Sweet', 'THIS', 'Tanja', 'Tengwar', 'Term', 'Test1', 'The Edge', 'Thick', 'Thin', 'Thorned', 'Three Point', 'Ticks Slant', 'Ticks', 'Tiles', 'Tinker-Toy', 'Tombstone', 'Train', 'Trek', 'Tsalagi', 'Tubular', 'Twisted', 'Two Point', 'USA Flag', 'Univers', 'Varsity', 'Wavy', 'Weird', 'Wet Letter', 'Whimsy', 'Wow'];

const selectedFont = computed(() => fonts.includes(font.value) ? font.value : defaultFont);

watch(selectedFont, async (name, _, onCleanup) => {
  fontStatus.value = 'ready';
  if (loadedFonts.has(name)) {
    return;
  }

  const controller = new AbortController();
  onCleanup(() => controller.abort());
  fontStatus.value = 'loading';
  try {
    const url = `https://unpkg.com/figlet@1.6.0/fonts/${encodeURIComponent(name)}.flf`;
    const response = await fetch(url, { signal: controller.signal, referrerPolicy: 'no-referrer' });
    if (!response.ok) {
      throw new Error('Font not available');
    }
    const definition = await response.text();
    if (!controller.signal.aborted) {
      figlet.parseFont(name, definition);
      loadedFonts.add(name);
      fontStatus.value = 'ready';
    }
  }
  catch {
    if (!controller.signal.aborted) {
      fontStatus.value = 'unavailable';
    }
  }
}, { immediate: true });

const rendered = computed(() => {
  if (fontStatus.value !== 'ready') {
    return { output: '', failed: false };
  }
  try {
    const output = figlet.textSync(input.value, {
      font: selectedFont.value as figlet.Fonts,
      width: width.value,
      horizontalLayout: spacing.value,
      whitespaceBreak: true,
    });
    return { output, failed: false };
  }
  catch {
    return { output: '', failed: true };
  }
});

const { download } = useDownloadFileFromBase64({
  source: computed(() => `data:text/plain;charset=utf-8;base64,${textToBase64(rendered.value.output)}`),
  filename: 'ascii-art.txt',
});
</script>

<template>
  <c-card style="max-width: 600px;">
    <c-input-text
      v-model:value="input"
      label="Your text:"
      placeholder="Your text to draw"
      raw-text
      multiline
      rows="4"
    />

    <n-divider />

    <n-grid cols="4" x-gap="12" w-full>
      <n-gi span="2">
        <c-select
          :value="selectedFont"
          label-position="top"
          label="Font:"
          :options="fonts"
          searchable="true"
          placeholder="Choose a font"
          @update:value="font = $event"
        />
      </n-gi>
      <n-gi span="2">
        <n-form-item label="Width:" label-placement="top" label-width="100" :show-feedback="false">
          <n-input-number v-model:value="width" min="0" max="10000" w-full placeholder="Width of the text" />
        </n-form-item>
      </n-gi>
    </n-grid>
    <n-form-item mt-3 :label="zh ? '字符间距' : 'Character spacing'" :show-feedback="false">
      <n-radio-group v-model:value="spacing">
        <n-radio value="default">
          {{ zh ? '字体默认' : 'Font default' }}
        </n-radio>
        <n-radio value="fitted">
          {{ zh ? '紧凑' : 'Fitted' }}
        </n-radio>
        <n-radio value="full">
          {{ zh ? '全宽' : 'Full width' }}
        </n-radio>
      </n-radio-group>
    </n-form-item>

    <n-divider />

    <div v-if="fontStatus === 'loading'" flex items-center justify-center>
      <n-spin size="medium" />
      <span class="ml-2">Loading font...</span>
    </div>

    <c-alert v-if="fontStatus === 'unavailable'" mt-1 text-center type="error">
      Could not load this font. Choose Standard to continue without a network connection.
    </c-alert>
    <c-alert v-else-if="rendered.failed" mt-1 text-center type="error">
      Could not render the text. Try a different width or font.
    </c-alert>

    <n-form-item v-if="fontStatus === 'ready' && !rendered.failed" label="ASCII art">
      <TextareaCopyable
        :value="rendered.output"
        mb-1 mt-1
        copy-placement="outside"
      />
    </n-form-item>
    <div v-if="rendered.output" flex justify-center>
      <c-button @click="download">
        {{ zh ? '下载 TXT' : 'Download TXT' }}
      </c-button>
    </div>
  </c-card>
</template>
