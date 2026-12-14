// Listed route objectives, not elevations of surrounding peaks or guarantees of reaching a summit.
// Leave ambiguous heights out, including conflicting figures for Khosar Gang and the Nanga Parbat camps.
const routes: Record<string, { route: string; metres?: number }> = {
  'k2-base-camp-trek': { route: 'Return via Askoli', metres: 5100 },
  'k2-base-camp-trek-and-gondogoro-la-trek': { route: 'Cross the pass to Hushe', metres: 5585 },
  'barah-broq-moses-peak-trek-5800m': { route: 'Barah village to Moses Peak', metres: 5800 },
  'broad-peak-expedition': { route: 'Baltoro Glacier via Concordia', metres: 8051 },
  'gasherbrum-i-expedition-8080-m': { route: 'Askoli to Gasherbrum Base Camp', metres: 8080 },
  'gasherbrum-ii-expedition8035-m': { route: 'Approach via the Baltoro Glacier', metres: 8035 },
  'hunza-valley': { route: 'Karimabad, Attabad Lake and Passu' },
  'k2-expedition-pakistan': { route: 'K2 via the Abruzzi Spur', metres: 8611 },
  'khosar-gang-peak-expedition': { route: 'Shigar Valley to Khosar Gang' },
  'kutwal-lake-trek-haramosh-valley-07-days': { route: 'Sassi to Kutwal Lake via Iskere', metres: 3310 },
  'laila-peak-expedition': { route: 'Hushe to Laila Peak Base Camp', metres: 6096 },
  'nanga-parbat-base-camp-trek': { route: 'Base camp via Fairy Meadows' },
  'naran-kaghan': { route: 'Kaghan Valley via Naran' },
  'pastore-peak-expedition': { route: 'Concordia to Pastoro Peak', metres: 6209 },
  'skardu-trek': { route: 'Skardu, Shigar and Khaplu' },
  'snow-lake-biafo-hispar-la-trek': { route: 'Biafo to Hispar via Snow Lake', metres: 5151 },
  'spantik-base-camp-trek': { route: 'Arandu to Golden Peak Base Camp', metres: 4360 },
  'spantik-peak-expedition': { route: 'Arandu to Golden Peak', metres: 7027 },
  'thalay-la-trek': { route: 'Khaplu to Hushe via Thalay La', metres: 4570 },
  'trango-towers-expedition': { route: 'Askoli to the Trango Towers' },
}

export function comparisonRoute(path: string) {
  return routes[path.split('/')[2]] ?? { route: 'Ask a guide' }
}
