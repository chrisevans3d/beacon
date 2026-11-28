type Art = 'chest' | 'open' | 'star' | 'bedtime' | 'school' | 'room';

export function QuestArt({ art, size = 32 }: { art: Art; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true">
    {(art === 'chest' || art === 'open') && <>
      {art === 'open' ? <>
        <path fill="#301e18" d="M4 2h16v2h2v8H2V4h2z" />
        <path fill="#aa642b" d="M5 4h14v2h1v4H4V6h1z" />
        <path fill="#fabb42" d="M7 9h4V6h4v3h4v5H5v-3h2z" />
        <path fill="#fff0a1" d="M12 7h2v2h-2zM8 10h2v2H8zM16 10h2v2h-2z" />
      </> : <>
        <path fill="#301e18" d="M4 4h16v2h2v7H2V6h2z" />
        <path fill="#d0873e" d="M5 6h14v2h1v3H4V8h1z" />
      </>}
      <path fill="#301e18" d="M2 12h20v9H2z" />
      <path fill="#9a5228" d="M4 14h16v5H4z" />
      <path fill="#bf7436" d="M4 14h16v2H4z" />
      <path fill="#f2be50" d="M10 11h4v6h-4z" />
      <path fill="#714524" d="M11 13h2v2h-2z" />
    </>}
    {art === 'star' && <>
      <path fill="currentColor" d="M10 2h4v5h3v2h5v4h-3v3h-2v6h-4v-3h-2v3H7v-6H5v-3H2V9h5V7h3z" />
      <path fill="#fff" opacity=".3" d="M11 4h2v6H7v2H4v-2h4V8h3z" />
    </>}
    {art === 'bedtime' && <>
      <path fill="#563623" d="M2 7h3v4h17v10h-3v-3H5v3H2z" />
      <path fill="#fff0df" d="M5 9h6v6H5z" />
      <path fill="#df4746" d="M11 10h10v6H11z" />
      <path fill="#fb7662" d="M11 10h10v2H11z" />
    </>}
    {art === 'school' && <>
      <path fill="#593c2b" d="M6 3h15v16h-3v2H4V5h2z" />
      <path fill="#a76237" d="M7 4h12v12H7z" />
      <path fill="#fff0cc" d="M7 17h13v2H6v-1h1zM9 7h8v5H9z" />
      <path fill="#e8a340" d="M11 8h4v2h-4z" />
    </>}
    {art === 'room' && <>
      <path fill="#5a361f" d="m12 2 10 5v10l-10 5-10-5V7z" />
      <path fill="#926036" d="M3 9l9 4v8l-9-5z" />
      <path fill="#774725" d="m12 13 9-4v7l-9 5z" />
      <path fill="#78b84a" d="m12 3 9 4v3l-9 4-9-4V7z" />
      <path fill="#487831" d="m12 12 9-4v2l-9 4-9-4V8z" />
      <path fill="#bf834e" d="M5 12h2v2H5zM8 16h2v2H8zM16 14h2v2h-2z" />
    </>}
  </svg>;
}

export function QuestLandscape() {
  return <svg className="quest-landscape" viewBox="0 0 420 110" preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="#87cce2" d="M0 0h420v110H0z" />
    <path fill="#d2e9e6" d="M25 22h33v-6h30v14H25zM302 28h28v-7h44v13h-72z" />
    <path fill="#719f9f" d="M0 83h20V72h22V59h21V46h26v12h22v13h19v11h38V69h19V56h18V37h24v13h21v12h19v12h20V63h20V51h30v13h30v14h51v32H0z" />
    <path fill="#487a50" d="M0 93h32v-9h64v9h51v-8h55v8h71v-8h77v8h70v17H0z" />
    <path fill="#745239" d="M21 67h8v29h-8zM382 58h9v37h-9z" />
    <path fill="#315d3e" d="M12 52h25v9h7v16H5V61h7zM372 43h28v12h8v18h-44V55h8z" />
    <path fill="#79ab50" d="M0 98h51v-4h58v5h57v-4h64v3h54v-3h71v4h65v11H0z" />
  </svg>;
}
