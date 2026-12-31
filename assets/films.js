// Filmography, and Cultures and Festivals: while the cursor is on a painting, parts of it move. The painting itself is never changed.
// Each scene lists what moves: [how, centre x, centre y, half width, half height, amount, extra, speed, start]
// Places are fractions of the painting, from its top left corner. A picture with no scene here only shimmers a little.
//   move: slides by (amount, extra)       sway: swings about the height given as extra     turn: rocks round its centre
//   grow: swells and shrinks              wave: water, extra is how fine the ripples are   flag: cloth in wind, fixed on the left
//   leaf: leaves, grass, flames           rings: ripples spreading from the centre         burst: a firework going off
//   glow: light that breathes, extra 1 makes it flicker like a flame                       twinkle: small lights, extra is how many across
//   spin: a clock hand, going round in ticks
// fall: dabs of paint that drift over the scene, with n (how many across), v (speed right and down), size, long, two colours, and box (left, top, right, bottom)
(function () {
  var snow = { n: 15, v: [.05, .16], size: .13, long: 1, a: '#ffffff', b: '#d5e2ff', den: .6 };
  var scenes = {
    // postcards
    'shabbat-card': { parts: [['leaf', .4, .275, .035, .09, .02, 12, 4], ['leaf', .583, .275, .035, .09, .02, 12, 4, 2], ['glow', .4, .28, .13, .2, .45, 1, 2.2], ['glow', .583, .28, .13, .2, .45, 1, 2.2, 2], ['twinkle', .5, .17, .45, .14, .8, 30, 2.6], ['glow', .49, .75, .24, .2, .16, 1, 1.6]] },
    'newyear-card': { parts: [['burst', .502, .106, .06, .1, 0, 0, .32, .4], ['burst', .304, .075, .044, .075, 0, 0, .32, .7], ['twinkle', .1, .2, .09, .2, .8, 24, 4], ['glow', .117, .206, .09, .2, .4, 0, 3], ['twinkle', .9, .22, .06, .2, .8, 24, 4], ['glow', .89, .22, .08, .2, .4, 0, 3, 2], ['move', .383, .36, .15, .29, 0, .016, 3.4], ['sway', .383, .36, .15, .29, .07, .62, 1.7], ['move', .625, .35, .14, .29, 0, .016, 3.4, 1.6], ['sway', .625, .35, .14, .29, .07, .62, 1.7, 1.6], ['sway', .221, .22, .05, .25, .05, 0, 2.2], ['sway', .804, .2, .05, .23, .05, 0, 2.2, 2], ['glow', .221, .419, .06, .1, .8, 1, 6], ['glow', .804, .369, .06, .1, .8, 1, 6, 3], ['sway', .5, .81, .09, .17, .03, .95, 2]], fall: { n: 13, v: [.02, .12], size: .09, long: 1.6, a: '#ffd257', b: '#ff5a4a', den: .35, spin: 2, box: [0, 0, 1, .68] } },
    'raya-card': { parts: [['twinkle', .5, .2, .5, .22, 1, 30, 2.6], ['glow', .49, .21, .15, .25, .25, 0, 1.5], ['grow', .583, .178, .035, .05, .16, 0, 2.4], ['leaf', .167, .45, .025, .06, .014, 14, 4], ['leaf', .252, .432, .025, .06, .014, 14, 4, 2], ['leaf', .34, .45, .025, .06, .014, 14, 4, 4], ['glow', .167, .45, .06, .1, .5, 1, 2.4], ['glow', .252, .432, .06, .1, .5, 1, 2.4, 2], ['glow', .34, .45, .06, .1, .5, 1, 2.4, 4], ['glow', .758, .56, .1, .1, .3, 1, 1.4], ['leaf', .08, .39, .1, .1, .014, 9, 2], ['leaf', .9, .37, .1, .11, .014, 9, 2, 2], ['sway', .48, .82, .08, .17, .03, .95, 1.8], ['sway', .265, .83, .11, .15, .04, .68, 1.8, 2]] },
    'gawai-card': { parts: [['glow', .458, .36, .18, .28, .22, 0, 1.5], ['sway', .655, .25, .11, .22, .07, .46, 1.7], ['sway', .755, .55, .05, .13, .08, .43, 1.7, 2], ['leaf', .86, .4, .14, .1, .01, 10, 1.8], ['leaf', .305, .65, .15, .13, .013, 12, 2], ['wave', .5, .65, .5, .05, .005, 60, 2], ['move', .3, .1, .2, .06, .02, 0, .7], ['move', .9, .17, .12, .06, .02, 0, .7, 2], ['glow', .45, .53, .22, .05, .3, 1, 1.4]], fall: { n: 9, v: [.05, -.03], size: .09, long: 1.3, a: '#ffe27a', b: '#fff6c4', den: .4 } },
    'dragonboat-card': { parts: [['flag', .333, .29, .078, .09, .022, 26, 4], ['wave', .5, .8, .5, .2, .006, 34, 2], ['move', .5, .8, .42, .2, .008, .006, 2.4], ['sway', .29, .82, .045, .13, .12, .86, 3.4], ['sway', .347, .82, .045, .13, .12, .86, 3.4], ['sway', .405, .82, .045, .13, .12, .86, 3.4], ['sway', .463, .82, .045, .13, .12, .86, 3.4], ['sway', .522, .82, .045, .13, .12, .86, 3.4], ['sway', .58, .82, .045, .13, .12, .86, 3.4], ['sway', .69, .74, .05, .08, .1, .8, 6.8], ['sway', .86, .65, .12, .14, .06, .82, 2.4], ['glow', .5, .2, .1, .16, .25, 0, 1.8], ['move', .12, .12, .16, .1, .016, 0, .6], ['move', .78, .1, .14, .1, .016, 0, .6, 1]] },
    'solstice-card': { parts: [['sway', .19, .17, .06, .16, .08, 0, 1.6], ['sway', .367, .14, .07, .16, .08, 0, 1.5, 1], ['sway', .63, .14, .07, .16, .08, 0, 1.6, 2], ['sway', .838, .17, .06, .16, .08, 0, 1.5, 3], ['glow', .19, .16, .08, .12, .35, 1, 1.6], ['glow', .367, .12, .08, .12, .35, 1, 1.6, 2], ['glow', .63, .12, .08, .12, .35, 1, 1.6, 4], ['glow', .838, .16, .08, .12, .35, 1, 1.6, 6], ['wave', .5, .52, .14, .14, .016, 16, 1.8], ['twinkle', .5, .22, .4, .16, .9, 30, 2.6], ['move', .47, .7, .12, .06, 0, .008, 2], ['glow', .5, .71, .16, .08, .16, 0, 1.6]], fall: { n: 5, v: [.01, -.08], size: .3, long: 1.6, a: '#ffffff', b: '#fff0dc', den: .6, alpha: .2, soft: 1, box: [.36, .32, .66, .68] } },
    'sarawakday-card': { parts: [['flag', .445, .195, .15, .15, .022, 22, 4], ['sway', .79, .1, .08, .12, .14, .22, 3.2], ['sway', .77, .31, .06, .12, .14, .2, 3.2, 3.1], ['wave', .5, .81, .5, .19, .005, 34, 2], ['move', .62, .73, .13, .09, .008, .006, 1.6], ['move', .345, .85, .15, .1, .01, .007, 1.5, 2], ['move', .855, .86, .14, .1, .009, .007, 1.7, 4], ['glow', .79, .36, .14, .2, .2, 0, 1.4], ['move', .1, .1, .14, .09, .016, 0, .6]] },
    'merdeka-card': { parts: [['flag', .418, .26, .18, .19, .022, 22, 4], ['burst', .1, .206, .1, .16, 0, 0, .32, 0], ['burst', .632, .09, .045, .085, 0, 0, .32, .4], ['burst', .9, .17, .096, .15, 0, 0, .32, .7], ['twinkle', .3, .58, .3, .09, .8, 26, 2.6], ['twinkle', .9, .6, .1, .08, .8, 26, 2.6], ['glow', .72, .35, .1, .28, .2, 0, 1.6], ['sway', .345, .83, .08, .12, .06, .95, 1.8], ['sway', .53, .855, .085, .12, .06, .95, 1.8, 2], ['sway', .713, .84, .08, .12, .06, .95, 1.8, 4], ['sway', .113, .855, .075, .11, .06, .95, 1.8, 3], ['sway', .904, .855, .075, .11, .06, .95, 1.8, 1]] },
    'christmas-card': { parts: [['grow', .5, .13, .08, .12, .2, 0, 2], ['glow', .5, .13, .14, .22, .4, 0, 2], ['twinkle', .5, .2, .5, .2, 1, 30, 2.6], ['glow', .5, .71, .17, .2, .3, 1, 1.6], ['sway', .378, .63, .03, .08, .06, .7, 1.8], ['sway', .625, .63, .04, .06, .05, .68, 1.6, 2], ['move', .28, .88, .055, .07, .008, 0, 1.4], ['move', .72, .885, .055, .07, .008, 0, 1.3, 2], ['move', .19, .83, .045, .05, .007, 0, 1.5, 1], ['move', .8, .83, .045, .05, .007, 0, 1.2, 3], ['leaf', .16, .45, .08, .09, .012, 9, 1.8], ['leaf', .758, .45, .06, .09, .012, 9, 1.8, 2]] },
    'easter-card': { parts: [['glow', .4, .44, .2, .3, .28, 0, 1.4], ['glow', .62, .68, .06, .11, .5, 0, 1.8], ['sway', .095, .83, .07, .15, .06, .98, 1.8], ['sway', .245, .81, .06, .15, .05, .98, 1.7, 2], ['sway', .305, .79, .06, .16, .05, .98, 1.8, 1], ['sway', .375, .86, .06, .12, .05, .98, 1.7, 3], ['sway', .75, .86, .06, .12, .05, .98, 1.8, 2], ['sway', .885, .82, .07, .15, .05, .98, 1.7], ['move', .1, .13, .14, .08, .02, 0, .7], ['move', .79, .09, .14, .08, .02, 0, .7, 1]], fall: { n: 7, v: [.05, .06], size: .12, long: 1.7, a: '#ffffff', b: '#ffe0ea', den: .35, spin: 1 } },
    'love-actually': { parts: [['grow', .55, .26, .13, .22, .13, 0, 3.4], ['twinkle', .165, .55, .1, .36, .6, 34, 3], ['glow', .165, .16, .06, .1, .4, 0, 2.4], ['move', .45, .5, .2, .1, .008, .004, 1], ['grow', .37, .69, .06, .1, .1, 0, 3.4, 1]] },
    'crazy-rich-asians': { parts: [['burst', .16, .13, .13, .21, 0, 0, .3, 0], ['burst', .5, .12, .1, .15, 0, 0, .3, .35], ['burst', .86, .13, .12, .2, 0, 0, .3, .68], ['twinkle', .5, .52, .5, .22, .5, 40, 3], ['glow', .5, .79, .07, .1, .4, 0, 2.6], ['glow', .82, .5, .09, .14, .35, 0, 2, 2]] },
    'notting-hill': { parts: [['leaf', .17, .07, .24, .17, .012, 9, 1.6], ['leaf', .37, .58, .07, .13, .008, 12, 1.8], ['leaf', .65, .58, .07, .13, .008, 12, 1.8, 2], ['leaf', .16, .49, .13, .07, .008, 12, 2], ['leaf', .84, .48, .13, .07, .008, 12, 2], ['wave', .11, .3, .05, .15, .008, 14, 1.6]], fall: { n: 9, v: [.05, .09], size: .15, long: 1.7, a: '#f7a8c8', b: '#ffe3ee', den: .38, spin: 1 } },
    'last-christmas': { parts: [['twinkle', .5, .2, .5, .22, .7, 34, 3.4], ['grow', .58, .55, .1, .25, .14, 0, 1.2], ['glow', .5, .1, .07, .12, .5, 0, 2.4], ['twinkle', .2, .75, .07, .2, .5, 34, 3]], fall: snow },
    'casablanca': { parts: [['grow', .5, .59, .1, .14, .16, 0, 1.3], ['twinkle', .5, .25, .45, .22, .6, 40, 2.6], ['glow', .325, .24, .07, .14, .5, 1, 3], ['glow', .675, .24, .07, .14, .5, 1, 3, 2], ['glow', .84, .56, .1, .14, .35, 0, 1.6]], fall: { n: 4, v: [.02, -.05], size: .3, long: 1.3, a: '#ffffff', b: '#bbbbbb', den: .6, alpha: .16, soft: 1 } },
    'when-harry-met-sally': { parts: [['leaf', .17, .24, .24, .3, .011, 9, 1.7], ['leaf', .83, .24, .25, .3, .011, 9, 1.7, 2], ['sway', .435, .63, .06, .34, .03, .95, 1.6], ['sway', .565, .65, .055, .32, .03, .95, 1.6, 2.4]], fall: { n: 9, v: [-.05, .12], size: .16, long: 1.7, a: '#f08a1d', b: '#f8c23c', den: .35, spin: 1 } },
    'lion': { parts: [['move', .2, .62, .32, .36, .02, .012, 1.1], ['leaf', .42, .28, .08, .25, .016, 14, 3], ['leaf', .64, .5, .08, .2, .016, 14, 3], ['leaf', .88, .6, .1, .25, .012, 14, 3], ['glow', .5, .46, .22, .36, .18, 0, 1.5], ['sway', .57, .74, .045, .16, .06, .9, 3]], fall: { n: 9, v: [.05, -.07], size: .13, long: 1.5, a: '#ffc531', b: '#fff0a0', den: .3, spin: 2, box: [.36, .05, 1, .9] } },
    'striped-pajamas': { parts: [['sway', .35, .47, .125, .32, .13, .2, 1.7], ['leaf', .2, .08, .34, .17, .01, 9, 1.8], ['leaf', .6, .84, .42, .18, .009, 12, 1.8], ['move', .75, .16, .4, .16, .014, 0, .6]] },
    'les-miserables': { parts: [['flag', .625, .2, .15, .15, .028, 24, 4], ['glow', .3, .74, .09, .15, .5, 1, 3], ['glow', .695, .74, .09, .15, .5, 1, 3, 2], ['twinkle', .5, .4, .5, .3, .35, 18, 1.6]], fall: { n: 11, v: [.03, -.13], size: .1, long: 1.4, a: '#ff9b2e', b: '#ffe08a', den: .45, box: [.1, .2, .9, 1] } },
    'unbroken': { parts: [['sway', .4, .72, .25, .22, .07, .82, 1.6], ['move', .4, .72, .27, .22, 0, .014, 1.6, 1.2], ['wave', .5, .77, .5, .25, .007, 34, 1.8], ['twinkle', .7, .75, .1, .22, .5, 34, 3], ['move', .3, .28, .14, .1, .022, .016, 1.3], ['glow', .7, .42, .14, .2, .2, 0, 1.5], ['move', .5, .12, .5, .1, .018, 0, .5]] },
    '12-years-a-slave': { parts: [['sway', .36, .34, .2, .17, .11, .18, 1.5], ['leaf', .22, .16, .32, .2, .01, 9, 1.7], ['leaf', .88, .72, .15, .26, .013, 9, 1.7], ['glow', .68, .47, .16, .24, .2, 0, 1.4], ['leaf', .15, .85, .3, .14, .006, 12, 1.8]], fall: { n: 8, v: [.04, -.04], size: .09, long: 1, a: '#ffe27a', b: '#fff6c4', den: .5 } },
    'seven': { parts: [['glow', .27, .68, .25, .12, .3, 1, 2.6], ['glow', .73, .68, .25, .12, .3, 1, 2.2, 2], ['twinkle', .5, .47, .13, .14, .6, 34, 2.4], ['grow', .5, .92, .13, .1, .04, 0, 1.4]], fall: { n: 17, v: [-.05, .85], size: .07, long: 5, a: '#b9d4e6', b: '#e8f3fa', den: .75, alpha: .6, box: [.37, 0, .64, .54] } },
    'proxies': { parts: [['twinkle', .5, .14, .32, .08, .7, 30, 3.4], ['sway', .49, .22, .1, .18, .12, 0, 1.5], ['twinkle', .4, .42, .2, .1, .6, 34, 2], ['glow', .49, .5, .16, .3, .2, 1, 1.8]], fall: { n: 17, v: [.02, -.12], size: .26, long: 1.7, a: '#ffffff', b: '#dfe6e6', den: .8, alpha: .34, soft: 1, box: [.345, .42, .415, .74] } },
    'kpop-demon-hunters': { parts: [['glow', .28, .6, .09, .16, .45, 0, 3.4], ['glow', .5, .53, .09, .16, .45, 0, 3.4, 2.1], ['glow', .72, .6, .09, .16, .45, 0, 3.4, 4.2], ['sway', .22, .22, .13, .3, .1, .55, 1.5], ['sway', .82, .24, .18, .32, .1, .55, 1.5, 1], ['twinkle', .16, .17, .18, .2, .8, 34, 3], ['twinkle', .84, .17, .18, .2, .8, 34, 3], ['glow', .5, .27, .16, .24, .14, 0, 1.6]], fall: { n: 10, v: [.02, -.12], size: .1, long: 1, a: '#ff7ad9', b: '#ffe7a8', den: .5 } },
    'eras-tour': { parts: [['sway', .5, .64, .3, .32, .08, .9, 1.8], ['sway', .47, .3, .27, .16, .06, .8, 1.8, 2], ['twinkle', .09, .66, .12, .34, .7, 40, 4], ['twinkle', .91, .66, .12, .34, .7, 40, 4], ['twinkle', .5, .11, .32, .05, .6, 40, 5]], fall: { n: 13, v: [.03, .17], size: .12, long: 1.8, a: '#ffd36b', b: '#ff9ad5', den: .5, spin: 3 } },
    'doomsday': { parts: [['rings', .62, .28, .42, .32, .02, 15, 3.4], ['glow', .62, .28, .1, .16, .45, 0, 3], ['sway', .52, .6, .07, .24, .14, .38, 2.4], ['glow', .1, .77, .2, .1, .4, 1, 3], ['glow', .85, .77, .22, .1, .4, 1, 3, 1]], fall: { n: 11, v: [.05, -.15], size: .11, long: 1.5, a: '#ff7a1f', b: '#ffd06a', den: .55, spin: 1 } },
    'twilight': { parts: [['grow', .67, .74, .13, .2, .14, 0, 1.3], ['glow', .6, .75, .07, .12, .4, 0, 2.6], ['glow', .75, .75, .07, .12, .4, 0, 2.6], ['leaf', .5, .5, .5, .25, .006, 8, 1.5], ['leaf', .14, .87, .18, .15, .01, 12, 2], ['leaf', .88, .88, .14, .12, .01, 12, 2], ['glow', .71, .23, .15, .24, .2, 0, 1.4]], fall: { n: 19, v: [-.08, .7], size: .06, long: 5, a: '#cfdde2', b: '#ffffff', den: .5, alpha: .4 } },
    'divergent': { parts: [['turn', .242, .54, .155, .22, .35, 0, 1], ['move', .77, .5, .32, .13, .034, -.012, 1.2], ['leaf', .5, .77, .5, .13, .01, 12, 1.8], ['wave', .5, .93, .5, .1, .008, 40, 1.8], ['glow', .25, .28, .2, .3, .16, 0, 1.4]] },
    'maze-runner': { parts: [['leaf', .13, .22, .2, .34, .012, 9, 1.8], ['leaf', .87, .22, .2, .34, .012, 9, 1.8, 2], ['leaf', .12, .88, .16, .13, .009, 12, 2], ['leaf', .9, .88, .14, .13, .009, 12, 2], ['glow', .5, .36, .14, .38, .28, 0, 1.6], ['sway', .505, .68, .035, .12, .14, .76, 5]], fall: { n: 9, v: [.05, .11], size: .13, long: 1.8, a: '#5fae3a', b: '#b5e06a', den: .28, spin: 1 } },
    'masterchef-junior': { parts: [['spin', .5, .164, .0535, .0867, 0, 0, 1.6], ['sway', .09, .3, .065, .24, .1, .12, 2.2], ['sway', .165, .26, .055, .2, .08, .12, 2.4, 1], ['sway', .24, .24, .04, .14, .13, .12, 2.6, 2], ['sway', .81, .38, .16, .32, .06, .12, 1.7], ['turn', .49, .44, .13, .2, .1, 0, 3], ['move', .105, .81, .07, .15, 0, .018, 3], ['move', .66, .81, .06, .15, 0, .018, 3, 1], ['move', .775, .81, .06, .15, 0, .018, 3, 2], ['move', .89, .81, .06, .15, 0, .018, 3, 3]] },
    'culinary-class-wars': { parts: [['leaf', .8, .44, .19, .24, .024, 9, 7], ['glow', .8, .4, .2, .4, .35, 1, 4], ['sway', .43, .33, .1, .28, .07, .6, 2.2], ['sway', .57, .33, .1, .28, .07, .6, 2.2, 3.1], ['glow', .8, .88, .12, .07, .4, 1, 4]], fall: { n: 13, v: [.02, -.26], size: .1, long: 1.6, a: '#ff8a1c', b: '#ffe06a', den: .6, box: [.62, 0, .97, .6] } },
    'menendez': { parts: [['sway', .09, .2, .17, .26, .05, .9, 1.4], ['sway', .92, .2, .17, .26, .05, .9, 1.4, 1], ['leaf', .1, .16, .17, .2, .011, 9, 1.8], ['leaf', .9, .16, .17, .2, .011, 9, 1.8], ['sway', .28, .42, .1, .2, .06, .7, 1.7, 2], ['sway', .67, .45, .09, .2, .06, .7, 1.7, 3], ['glow', .5, .5, .2, .24, .22, 0, 1.5]] },
    'jonbenet-ramsey': { parts: [['glow', .505, .53, .11, .2, .4, 1, 2], ['twinkle', .15, .7, .1, .08, .5, 20, 1.6], ['twinkle', .83, .7, .1, .08, .5, 20, 1.6], ['sway', .325, .72, .045, .24, .05, .95, 1.6], ['sway', .66, .67, .04, .2, .05, .82, 1.6, 1]], fall: snow },
    'when-life-gives-you-tangerines': { parts: [['leaf', .83, .32, .2, .32, .011, 8, 1.7], ['wave', .4, .47, .42, .07, .007, 60, 1.8], ['leaf', .15, .82, .2, .2, .009, 12, 1.9], ['leaf', .68, .86, .16, .16, .009, 12, 1.9], ['sway', .37, .75, .05, .2, .05, .92, 1.6], ['sway', .46, .73, .055, .22, .05, .92, 1.6, 2], ['move', .35, .11, .4, .1, .02, 0, .6]], fall: { n: 8, v: [.06, .08], size: .12, long: 1.6, a: '#ffd21f', b: '#fff3a0', den: .45, spin: 1 } },
    'crash-landing-on-you': { parts: [['sway', .5, .4, .34, .48, .09, .04, 1.4], ['move', .5, .36, .34, .5, 0, .022, 1, 1], ['move', .1, .08, .16, .1, .016, 0, .7], ['move', .88, .15, .16, .1, .016, 0, .7], ['wave', .51, .93, .05, .1, .006, 40, 2]] },
    'descendants-of-the-sun': { parts: [['wave', .42, .6, .12, .11, .009, 46, 2], ['wave', .64, .56, .1, .07, .007, 46, 2], ['twinkle', .45, .58, .14, .1, .4, 40, 3], ['glow', .5, .3, .18, .28, .22, 0, 1.5], ['sway', .295, .79, .05, .22, .04, .95, 1.6], ['sway', .365, .82, .04, .2, .05, .95, 1.6, 2], ['move', .5, .12, .22, .12, .014, 0, .7]], fall: { n: 8, v: [.09, -.02], size: .08, long: 1.4, a: '#fff0c0', b: '#ffffff', den: .4, alpha: .8 } },
    'dp': { parts: [['glow', .335, .25, .13, .24, .5, 1, 3], ['twinkle', .52, .42, .13, .12, .6, 26, 2.4], ['twinkle', .09, .37, .06, .13, .4, 6, 1.6], ['twinkle', .68, .46, .04, .08, .4, 6, 1.6, 2], ['move', .435, .78, .065, .24, .004, .016, 3.2], ['move', .565, .78, .065, .24, .004, .016, 3.2, 3.1]] },
    'the-glory': { parts: [['sway', .465, .19, .07, .2, .16, 0, 1.5], ['sway', .625, .22, .075, .22, .16, 0, 1.4, 1], ['sway', .76, .26, .085, .24, .13, 0, 1.3, 2], ['sway', .935, .2, .07, .2, .16, 0, 1.5, 3], ['glow', .2, .35, .24, .36, .25, 0, 1.4]], fall: { n: 7, v: [-.04, .09], size: .13, long: 1.8, a: '#ffffff', b: '#e9edf7', den: .3, spin: 1, box: [-1, -1, 2, .5] } },
    '100-days-of-deception': { parts: [['move', .53, .7, .24, .25, .03, 0, 1.2], ['glow', .205, .33, .11, .2, .4, 1, 2.6], ['glow', .89, .33, .09, .16, .4, 1, 2.6, 2], ['glow', .36, .77, .08, .13, .45, 0, 2.4], ['twinkle', .77, .5, .18, .18, .4, 14, 1.8], ['twinkle', .22, .67, .12, .1, .4, 14, 1.8], ['move', .3, .1, .35, .12, .016, 0, .6]] },
    'squid-game-1': { parts: [['turn', .77, .83, .16, .14, .3, 0, 1.6], ['move', .245, .38, .04, .1, .006, .014, 4], ['move', .375, .27, .035, .1, .006, .014, 4, 1], ['move', .48, .3, .035, .1, .006, .014, 4, 2], ['move', .5, .17, .035, .1, .006, .014, 4, 3], ['move', .6, .4, .035, .1, .006, .014, 4, 4], ['move', .72, .4, .035, .1, .006, .014, 4, 5], ['move', .845, .33, .035, .1, .006, .014, 4, 1.5], ['move', .045, .77, .035, .1, .006, .014, 4, 2.5], ['move', .13, .7, .035, .1, .006, .014, 4, 3.5], ['move', .265, .62, .035, .1, .006, .014, 4, .5], ['sway', .45, .7, .035, .14, .08, .8, 2], ['sway', .535, .7, .035, .14, .08, .8, 2, 3.1]] },
    'toy-story': { parts: [['move', .487, .72, .1, .22, 0, -.03, 2.4], ['move', .325, .85, .06, .12, .02, 0, 1.6], ['sway', .81, .55, .13, .11, .1, .62, 2], ['move', .645, .9, .05, .08, .012, -.02, 3], ['move', .185, .75, .05, .08, 0, -.012, 2.6, 1], ['twinkle', .485, .28, .11, .18, .8, 34, 3], ['glow', .54, .19, .07, .11, .3, 0, 1.6], ['wave', .355, .28, .04, .26, .006, 16, 1.6], ['wave', .61, .28, .04, .26, .006, 16, 1.6, 2]] },
    'frozen': { parts: [['wave', .22, .17, .26, .25, .018, 11, 1.2], ['wave', .56, .2, .1, .28, .016, 11, 1.2, 2], ['wave', .94, .24, .1, .3, .018, 11, 1.2, 4], ['glow', .22, .2, .26, .3, .4, 0, 1.3], ['glow', .71, .46, .18, .4, .28, 0, 1.8], ['glow', .707, .63, .05, .09, .4, 1, 2.6], ['twinkle', .3, .2, .3, .25, .7, 34, 2.6]], fall: snow },
    'ice-age': { parts: [['move', .3, .65, .15, .18, .014, .008, 1.8], ['move', .56, .65, .12, .14, .012, .008, 2, 1], ['move', .74, .67, .08, .09, .01, .01, 2.4, 2], ['sway', .83, .86, .075, .14, .16, .97, 2.6], ['glow', .78, .25, .16, .26, .2, 0, 1.4]], fall: snow },
    'bohemian-rhapsody': { parts: [['leaf', .72, .58, .3, .18, .016, 16, 5], ['leaf', .05, .56, .055, .14, .016, 16, 5], ['twinkle', .7, .6, .32, .18, .5, 40, 4], ['glow', .1, .065, .14, .1, .5, 0, 4], ['glow', .37, .065, .14, .1, .5, 0, 4, 1.5], ['glow', .64, .065, .14, .1, .5, 0, 4, 3], ['glow', .91, .065, .14, .1, .5, 0, 4, 4.5], ['sway', .755, .74, .09, .27, .05, .97, 2], ['wave', .92, .76, .07, .08, .005, 24, 2], ['sway', .2, .2, .12, .16, .08, 0, 1.5], ['sway', .8, .25, .13, .25, .08, 0, 1.5, 2]] },
    'hachi': { parts: [['sway', .487, .5, .07, .13, .07, .62, 1.7], ['sway', .56, .73, .05, .1, .16, .8, 4], ['move', .16, .54, .22, .13, .024, 0, 1], ['glow', .37, .33, .09, .15, .4, 1, 2.4], ['glow', .82, .53, .13, .12, .25, 0, 1.6], ['glow', .69, .55, .06, .12, .25, 0, 1.6, 2]], fall: snow },
    'the-walking-dead': { parts: [['move', .53, .7, .13, .28, .005, .013, 3], ['leaf', .15, .76, .2, .24, .009, 12, 1.8], ['leaf', .88, .76, .16, .24, .009, 12, 1.8, 2], ['move', .1, .62, .045, .1, .014, .004, 1.3], ['move', .9, .64, .05, .12, .014, .004, 1.3, 2], ['move', .235, .17, .09, .09, .024, .014, 1.4], ['move', .79, .16, .09, .09, .024, .014, 1.4, 2], ['wave', .38, .15, .05, .2, .014, 14, 1.2], ['wave', .68, .18, .05, .2, .014, 14, 1.2]] },
    'squid-game-2': { parts: [['turn', .5, .8, .54, .25, .075, 0, 1.3], ['twinkle', .5, .92, .5, .09, .6, 30, 4], ['twinkle', .5, .25, .5, .06, .5, 14, 4], ['glow', .49, .17, .18, .24, .3, 0, 2.2], ['sway', .5, .14, .15, .16, .05, 0, 1.8]], fall: { n: 13, v: [0, .3], size: .13, long: 1.3, a: '#ffcf3a', b: '#fff0a6', den: .55, spin: 3, box: [.3, .1, .7, .75] } }
  };

  var MOST = 16;
  var kinds = ['', 'move', 'sway', 'wave', 'flag', 'leaf', 'turn', 'grow', 'rings', 'glow', 'twinkle', 'burst', 'spin'];
  var vertex = 'attribute vec2 p; varying vec2 v; void main() { v = vec2(p.x, 1. - p.y); gl_Position = vec4(p * 2. - 1., 0., 1.); }';
  var fragment = [
    'precision highp float;',
    'varying vec2 v; uniform sampler2D img; uniform float t, on;',
    'uniform vec4 place[16], how[16]; uniform float kind[16];',
    'uniform vec4 fa, fb, box; uniform vec3 ca, cb; uniform vec4 fc;',
    'const vec2 S = vec2(1.62, 1.);',
    'float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }',
    'float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }',
    'float square(vec2 q) { q *= q; q *= q; return 1. - smoothstep(.62, 1., sqrt(sqrt(q.x + q.y))); }',
    'float oval(vec2 q) { return 1. - smoothstep(.6, 1., length(q)); }',
    'vec2 rustle(vec2 p, float s, float k) { return vec2(noise(p * s + vec2(k, -k * .6)), noise(p * s + vec2(7. - k * .7, 3. + k))) - .5; }',
    'float dabs(vec2 p, float layer, out float pick) {',
    '  float n = fa.x * (1. + layer * .45), len = fa.w; vec2 g = p * S * n;',
    '  g -= fa.yz * n * S * t * (1. - layer * .25); g.x += sin(p.y * 9. + t * 1.3 + layer * 2.) * .22 * step(len, 4.);',
    '  if (len > 4.) g.y /= len; vec2 id = floor(g) + layer * 17., f = fract(g) - .5;',
    '  float h = hash(id); pick = hash(id + 3.7); if (h > fb.x) return 0.;',
    '  f -= (vec2(hash(id + 1.3), hash(id + 2.1)) - .5) * .4; float a = pick * 6.28 + fb.z * t * (h * 2. + .4);',
    '  if (len > 4.) { f.x += f.y * .08; f.x *= 1. / 1.; return (1. - smoothstep(.5, 1., length(f / vec2(fb.w, .3)))); }',
    '  f = mat2(cos(a), sin(a), -sin(a), cos(a)) * f; float r = length(f / vec2(fb.w * len, fb.w)) * (.85 + .5 * noise(p * 90.));',
    '  return 1. - smoothstep(mix(.7, .05, fc.x), 1., r); }',
    'void main() {',
    '  vec2 d = rustle(v, 26., t * .8) * .0022 * on; float light = 0., spark = 0.;',
    '  for (int i = 0; i < 16; i++) { float k = kind[i]; if (k < .5) break;',
    '    vec4 b = place[i], h = how[i]; vec2 q = (v - b.xy) / b.zw; if (max(abs(q.x), abs(q.y)) > 1.) continue;',
    '    float s = sin(t * h.z + h.w) - sin(h.w) * (1. - on);',
    '    if (k < 1.5) d += square(q) * h.xy * s * on;',
    '    else if (k < 2.5) { vec2 r = (v - vec2(b.x, h.y)) * S; d += square(q) * h.x * s * on * vec2(-r.y, r.x) / S; }',
    '    else if (k < 3.5) d += square(q) * on * h.x * vec2(sin(v.y * h.y + t * h.z + 5. * v.x + h.w), .45 * sin(v.x * h.y * .5 + v.y * h.y - t * h.z));',
    '    else if (k < 4.5) d += square(q) * on * h.x * (q.x * .5 + .5) * vec2(.25 * cos(v.x * h.y - t * h.z), sin(v.x * h.y - t * h.z));',
    '    else if (k < 5.5) d += square(q) * on * h.x * 2. * rustle(v * S, h.y, t * h.z * .5 + h.w);',
    '    else if (k < 6.5) { float a = h.x * s * on * oval(q); vec2 r = mat2(cos(a), sin(a), -sin(a), cos(a)) * q; d += (q - r) * b.zw; }',
    '    else if (k < 7.5) d += oval(q) * (v - b.xy) * h.x * s * on;',
    '    else if (k < 8.5) { float r = length(q); d += oval(q) * on * h.x * normalize(q + 1e-4) * sin(r * h.y - t * h.z) * min(1., r * 4.) ; }',
    '    else if (k < 9.5) { float w = 1. - smoothstep(0., 1., length(q)); light += w * on * h.x * mix(s * .55 + .2, 1.3 * noise(vec2(t * h.z * 2.4, h.w * 9.)) - .4, h.y); }',
    '    else if (k < 10.5) { float m = noise(v * S * h.y * .5 + h.w); spark += square(q) * on * h.x * 1.5 * sin(t * h.z + 9. * m); }',
    '    else if (k > 11.5) { float n = t * h.z, a = -(floor(n) + smoothstep(0., .3, fract(n))) * .5236; vec2 r = mat2(cos(a), sin(a), -sin(a), cos(a)) * q; d += (q - r) * b.zw * (1. - smoothstep(.97, 1., length(q))); }',
    '  }',
    '  vec3 c = texture2D(img, clamp(v - d, .002, .998)).rgb;',
    '  for (int i = 0; i < 16; i++) { float k = kind[i]; if (k < .5) break; if (k < 10.5 || k > 11.5) continue;',
    '    vec4 b = place[i], h = how[i]; vec2 q = (v - b.xy) / b.zw; float r = length(q); if (r > 1.) continue;',
    '    float f = fract(t * h.z + h.w + .45), open = smoothstep(0., .4, f), dim = smoothstep(.72, 1., f);',
    '    vec2 side = vec2(b.z * 1.1, .03); vec3 sky = mix(texture2D(img, b.xy - side).rgb, texture2D(img, b.xy + side).rgb, q.x * .5 + .5) * (.75 + .4 * noise(v * S * 26.));',
    '    float gone = max(smoothstep(open - .12, open + .02, r), dim) * (1. - smoothstep(.6, 1., r));',
    '    c *= 1. + on * .7 * (1. - smoothstep(0., .5, f)); c = mix(c, min(c, sky * 1.3), gone * on);',
    '  }',
    '  float lum = dot(c, vec3(.3, .59, .11));',
    '  if (spark != 0.) { float near = 0.; // only small lights twinkle, not large pale areas',
    '    for (int i = 0; i < 8; i++) { float a = float(i) * .785; near += dot(texture2D(img, v - d + vec2(cos(a), sin(a)) * .026 / S).rgb, vec3(.0375, .07375, .01375)); }',
    '    c *= 1. + max(spark, -.6) * smoothstep(.05, .22, lum - near); }',
    '  c *= 1. + light; c += max(light, 0.) * .1 * vec3(1., .85, .6) * step(.02, max(c.r - c.b, c.b - c.r));',
    '  if (fa.x > 0.) { vec2 e = smoothstep(box.xy - .001, box.xy + .04, v) * (1. - smoothstep(box.zw - .04, box.zw + .001, v)); float room = e.x * e.y;',
    '    for (int l = 0; l < 2; l++) { float pick; float a = dabs(v, float(l), pick); c = mix(c, mix(ca, cb, pick) * (.9 + .2 * noise(v * 160.)), a * fb.y * room * on); } }',
    '  gl_FragColor = vec4(c, 1.); }'
  ].join('\n');

  var tiles = document.querySelectorAll('.painted, .post li');
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var touch = matchMedia('(hover: none)'); // on a phone a tap starts it, and a tap elsewhere stops it
  var spare = [];

  function rgb(hex) { return [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16) / 255; }); }

  // One drawing surface. Two are enough: one for the painting in use, one for the painting it is leaving
  function surface() {
    var canvas = document.createElement('canvas');
    canvas.width = 640; canvas.height = 395;
    var gl = canvas.getContext('webgl', { alpha: false, antialias: false });
    if (!gl) return null;
    var program = gl.createProgram();
    [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].forEach(function (s) {
      var shader = gl.createShader(s[0]);
      gl.shaderSource(shader, s[1]); gl.compileShader(shader); gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(program) || 'films.js: no shader'); return null; }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, 'p');
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    var at = {};
    function u(name) { return at[name] || (at[name] = gl.getUniformLocation(program, name)); }
    return {
      canvas: canvas,
      load: function (img, scene) {
        var place = [], how = [], kind = [];
        for (var i = 0; i < MOST; i++) {
          var p = scene.parts[i] || ['', 0, 0, 1, 1];
          kind.push(kinds.indexOf(p[0]));
          place.push(p[1], p[2], p[3], p[4]);
          how.push(p[5] || 0, p[6] || 0, p[7] || 0, p[8] || 0);
        }
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        gl.uniform1fv(u('kind[0]'), kind); gl.uniform4fv(u('place[0]'), place); gl.uniform4fv(u('how[0]'), how);
        var f = scene.fall || { n: 0, v: [0, 0], a: '#000000', b: '#000000' };
        gl.uniform4f(u('fa'), f.n, f.v[0], f.v[1], f.long || 1);
        gl.uniform4f(u('fb'), f.den || 0, f.alpha || .92, f.spin || 0, f.size || .1);
        gl.uniform4f(u('fc'), f.soft || 0, 0, 0, 0);
        gl.uniform4fv(u('box'), f.box || [-1, -1, 2, 2]);
        gl.uniform3fv(u('ca'), rgb(f.a)); gl.uniform3fv(u('cb'), rgb(f.b));
      },
      draw: function (seconds) {
        gl.uniform1f(u('t'), seconds);
        gl.uniform1f(u('on'), Math.min(1, seconds / .8));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    };
  }

  tiles.forEach(function (tile) {
    var img = tile.querySelector('img');
    var now = null;
    var frame = 0;

    function start() {
      if (now || still.matches || !img.complete || !img.naturalWidth) return;
      now = spare.pop() || surface();
      if (!now) return;
      var mine = now;
      var begun = 0;
      mine.load(img, scenes[img.dataset.film] || { parts: [] });
      mine.draw(0);
      mine.canvas.className = '';
      img.after(mine.canvas);
      frame = requestAnimationFrame(function next(ms) {
        begun = begun || ms;
        mine.draw((ms - begun) / 1000);
        frame = requestAnimationFrame(next);
      });
    }

    function stop() {
      if (!now) return;
      var mine = now;
      now = null;
      cancelAnimationFrame(frame);
      mine.canvas.className = 'leaving';
      setTimeout(function () { mine.canvas.remove(); spare.push(mine); }, 260);
    }

    tile.addEventListener('mouseenter', start);
    tile.addEventListener('mouseleave', function () { if (!(touch.matches && document.activeElement === tile)) stop(); });
    tile.addEventListener('focus', function () { if (touch.matches || tile.matches(':focus-visible')) start(); });
    tile.addEventListener('blur', stop);
  });
})();
