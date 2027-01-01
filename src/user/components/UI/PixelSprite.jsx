const palette = {
  k: '#05070f',
  w: '#F4F3EA',
  y: '#FFD447',
  o: '#FFAB0A',
  r: '#FF4B3E',
  b: '#3478f6',
  d: '#1414f0',
  g: '#A3E635',
  p: '#8b5cf6',
  c: '#22D3EE',
  s: '#c7c9e8',
  n: '#8a5a2b',
  f: '#ffd2a8',
  l: '#f1f5f9',
  m: '#94a3b8',
  u: '#475569',
}

const sprites = {
  cloud: [
    '..........llllll................',
    '........llllllllll..............',
    '.......lllwwwwwwwll....llll.....',
    '....llllwwwwwwwwwwwll.llllll....',
    '..lllwwwwwwwwwwwwwwwwwwwwwwwwl..',
    '.llwwwwwwwwwwwwwwwwwwwwwwwwwwwl.',
    '.lwwwwwwwmmmmmmmmwwwwwwwwwwwmml.',
    'lwwwwmmmmmmmmmmmmmmmmmmmmmmmmmu.',
    'lwwmmmmmmmmmmmmmmmmmmmmmmmmmmuu.',
    '.mmmmmmmmmmmmmmmmmmmmmmmmmmuuuu.',
    '..uuuuuuuuuuuuuuuuuuuuuuuuuuu...',
  ],
  coin: ['..oooo..', '.oyyyyo.', 'oyywyyyo', 'oywyoyyo', 'oywyoyyo', 'oyyyoyyo', '.oyyyyo.', '..oooo..'],
  star: ['.....y.....', '....yyy....', '....ywy....', 'yyyywyyyyyy', '.yywyyyyyy.', '..yyyyyyy..', '..yyyyyyy..', '.yyyy.yyyy.', '.yy.....yy.'],
  block: ['kkkkkkkkkk', 'knnnnnnnnk', 'knonnnnonk', 'knnonnonnk', 'knnnoonnnk', 'knnnoonnnk', 'knnonnonnk', 'knonnnnonk', 'knnnnnnnnk', 'kkkkkkkkkk'],
  gamepad: ['..pppppppppp..', '.pppppppppppp.', 'ppwppppppppypp', 'pwwwppppppgprp', 'ppwppppppppbpp', 'pppppkkkkppppp', 'pppp......pppp', '.pp........pp.'],
  ball: ['...gggg...', '.ggwggggg.', '.gwggggwg.', 'ggggggwggg', 'wwggggwggg', 'ggwwwwgggg', 'ggggggwggg', '.ggggggwg.', '.ggggggww.', '...gggg...'],
  palette: ['...nnnnnn...', '.nnffffffnn.', 'nffrrffbbffn', 'nffrrffbbffn', 'nfffffffffff', 'nfyyfffffnn.', 'nfyyffffn...', '.nffggffn...', '..nnnnnn....'],
  note: ['....cccccccc', '....cccccccc', '....cc....cc', '....cc....cc', '....cc....cc', '....cc....cc', '.cccc..cccc.', 'ccccc.ccccc.', '.ccc...ccc..'],
  chip: ['..s.s.s.s..', '.bbbbbbbbb.', 'sbbbbbbbbbs', '.bbcccccbb.', 'sbbcwwccbbs', '.bbcccccbb.', 'sbbbbbbbbbs', '.bbbbbbbbb.', '..s.s.s.s..'],
  book: ['.rrrr..rrrr.', 'rwwwwrrwwwwr', 'rwkkwrrwkkwr', 'rwwwwrrwwwwr', 'rwkkwrrwkkwr', 'rwwwwrrwwwwr', 'rrrrrrrrrrrr'],
  wrench: ['.......oo.', '......oo..', '......ooo.', '.....ooooo', '....ooooo.', '...ooo....', '..ooo.....', '.ooo......', 'oooo......', 'ooo.......'],
  trophy: ['yyyyyyyyyy', 'y.ywyyyy.y', 'y.ywyyyy.y', '.yywyyyyy.', '...yyyy...', '....yy....', '....yy....', '..oooooo..', '.oooooooo.'],
  player: ['...nnnnn....', '..nnnnnnn...', '..nffffkf...', '..nfffffff..', '...ffff.....', '..oooooo....', '.fooorooof..', '.f.oooo..f..', '...dddd.....', '..ff..ff....', '..ww...wwww.', '.kkk....kk..'],
  soccer: ['...kkkk...', '.kkwwwwkk.', '.kwwkkwwk.', 'kwwkkkkwwk', 'kkwwkkwwkk', 'kkwwwwwwkk', 'kwwwwwwwwk', '.kwkkkkwk.', '.kkwkkwkk.', '...kkkk...'],
  hero: ['.....y......', '.....s......', '..pppppppp..', '.pkkkkkkkkp.', '.pkcckkcckp.', '.pkkkkkkkkp.', '..pppppppp..', '.s.ssssss.s.', 's..sggsss..s', '...ssssss...', '...ss..ss...', '..ppp..ppp..'],
}

export function PixelSpriteRects({ name }) {
  const rows = sprites[name] ?? sprites.block
  return (
    <>
      {rows.flatMap((row, y) =>
        [...row].map((ch, x) =>
          palette[ch] ? (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width="1.03"
              height="1.03"
              fill={palette[ch]}
            />
          ) : null,
        ),
      )}
    </>
  )
}

export const spriteSize = (name) => {
  const rows = sprites[name] ?? sprites.block
  return { w: Math.max(...rows.map((r) => r.length)), h: rows.length }
}

export default function PixelSprite({ name, size = 40, className }) {
  const { w, h } = spriteSize(name)
  return (
    <svg
      className={className}
      width={size}
      height={(size * h) / w}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <PixelSpriteRects name={name} />
    </svg>
  )
}
