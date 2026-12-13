<script setup lang="ts">
import HomeConductor from './HomeConductor.vue';
import { config } from '@/config';
</script>

<template>
  <div class="station-window" aria-hidden="true">
    <div class="rail-scape">
      <svg class="station-sky" viewBox="0 0 640 300" preserveAspectRatio="xMidYMid slice" focusable="false">
        <defs>
          <pattern id="station-roofs" width="86" height="52" patternUnits="userSpaceOnUse">
            <path fill="var(--roof)" d="M0 12H8V2H22V38H30V22H53V15H71V28H79V12H86V52H0Z" />
            <path fill="var(--windows)" d="M12 6H16V9H12ZM12 12H16V15H12ZM12 18H16V21H12ZM33 26H45V29H33ZM57 20H68V23H57ZM57 26H63V29H57Z" />
          </pattern>
        </defs>
        <circle cx="477" cy="129" r="106" fill="var(--sun)" />
        <circle cx="477" cy="129" r="132" fill="none" stroke="var(--glint)" stroke-width="1.25" stroke-dasharray="4 6" />
        <g class="clouds" fill="var(--cloud)">
          <path d="M36 93H244Q251 93 258 90H229Q215 70 192 78Q174 41 142 67Q106 57 96 83H55Z" />
          <path d="M433 111H699V78H653Q633 44 603 63Q585 34 561 55Q524 57 521 84Q503 71 480 95ZM461 119H548L520 124H473Z" />
          <path d="M24 130H119L115 126H40ZM159 109H237L220 103H188ZM524 146H647L641 141H549Z" />
        </g>
        <path d="M0 183Q47 181 111 146L127 150L185 119L224 157L310 175L372 121L402 111L485 163L565 124L674 171V225H0Z" fill="var(--hill)" />
        <path d="M0 182L59 171L101 186L140 169L153 172L184 158L253 187L311 179L395 196L473 168L526 176L560 161L644 189V269H0Z" fill="var(--coast)" />
        <path d="M0 164H640V207H0Z" fill="url(#station-roofs)" />
        <path d="M0 205H640V300H0Z" fill="var(--water)" />
        <g stroke="var(--glint)" stroke-width="2.4" stroke-linecap="round">
          <path d="M62 213H139M147 213H202M440 214H542M564 214H634M126 219H198M214 223H231M461 220H504M546 222H565M561 229H622M526 235H566M611 248H638M118 236H201M92 242H147" />
        </g>
        <g stroke="var(--wire)" stroke-width="1.6" fill="none">
          <path d="M13 63Q79 89 145 79Q360 115 576 54L670 43M13 79Q80 102 145 93Q361 125 576 63L670 51M185 95V84M522 78V68" />
          <path d="M576 34V305M145 67V267" stroke-width="5" />
          <path d="M132 79H156M137 93H155M547 54H602M547 63H602M550 63L574 91M553 54V47M589 54V47M579 144L595 132H626" stroke-width="3" />
          <path d="M558 162H598M556 165H599M569 134V177M584 135V177" />
        </g>
        <g class="express">
          <image :href="`${config.app.baseUrl}images/nova-express.svg`" x="64" y="195" width="181" height="59" />
        </g>
        <g fill="var(--wire)">
          <path d="M0 252H640V266H0ZM37 272H215V278H37ZM525 272H640V278H525ZM86 260H100V302H86ZM221 260H243V302H221ZM585 260H607V302H585Z" />
          <path d="M25 259L85 292L145 259H156L85 302L15 259ZM489 259L547 295L599 259H611L547 302L476 259Z" />
        </g>
        <path d="M0 257H640" stroke="var(--rail)" stroke-width="3" />
        <g class="stars" fill="var(--glint)">
          <path d="M192 23L195 34L204 37L195 40L192 51L189 40L179 37L189 34ZM160 40L162 46L168 48L162 50L160 56L158 50L152 48L158 46ZM523 103L526 114L536 117L526 120L523 131L520 120L510 117L520 114ZM549 95L551 102L558 104L551 106L549 113L547 106L540 104L547 102Z" />
        </g>
      </svg>
      <HomeConductor />
    </div>
  </div>
</template>

<style scoped>
.station-window {
  --sky: #7acee3;
  --sun: #ffd476;
  --glint: #fffada;
  --cloud: #fff8db;
  --hill: #70b8c6;
  --coast: #4e99b0;
  --roof: #397e9e;
  --windows: #a3d3dc;
  --water: #72ced0;
  --wire: #2c5170;
  --rail: #5196b4;
  position: absolute;
  inset: 0 0 0 42%;
  background: #ffc453;
  pointer-events: none;
  clip-path: polygon(19% 0, 100% 0, 100% 100%, 0 100%);
}
:global(.dark .station-window) {
  --sky: #304b80;
  --sun: #ed9876;
  --glint: #ffe1a2;
  --cloud: #526da5;
  --hill: #375483;
  --coast: #2f436d;
  --roof: #23355a;
  --windows: #ffd079;
  --water: #47669c;
  --wire: #142745;
  --rail: #335379;
  background: #e57c5c;
}
.rail-scape {
  position: absolute;
  inset: 0 0 0 1.6%;
  background: var(--sky);
  clip-path: polygon(19% 0, 100% 0, 100% 100%, 0 100%);
}
.station-sky, .conductor {
  position: absolute;
  height: 100%;
  width: 100%;
  inset: 0;
}
.conductor {
  inset: auto 3% 0 auto;
  height: 98%;
  width: 80%;
}
@container catalog (max-width: 45rem) {
  .station-window { left: 42%; }
  .conductor { width: 93%; right: -3%; }
}
@container catalog (max-width: 35rem) {
  .station-window { inset: 0 0 0 39%; }
  .rail-scape { left: 2.3%; }
  .conductor { width: 105%; right: -10%; height: 100%; }
}
@media (prefers-reduced-motion: no-preference) {
  .express { animation: depart 16s ease-in-out infinite; }
  .clouds { animation: drift 15s linear alternate infinite; }
  .stars { animation: shine 4.4s ease-in-out infinite; }
  @keyframes depart {
    0%, 17% { transform: translateX(0); }
    51% { transform: translateX(620px); }
    51.01%, 69% { transform: translateX(-262px); }
    98%, 100% { transform: translateX(0); }
  }
  @keyframes drift {
    to { transform: translateX(-24px); }
  }
  @keyframes shine {
    40% { opacity: .4; }
    65% { opacity: 1; }
  }
}
@media (forced-colors: active) {
  .station-window { display: none; }
}
</style>
