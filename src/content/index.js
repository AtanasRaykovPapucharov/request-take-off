import { PART1, CHAPTERS } from './story-part1.js'
import { PART2, ENDINGS, EPILOGUE } from './story-part2.js'

export const STORY = { ...PART1, ...PART2 }
export { CHAPTERS, ENDINGS, EPILOGUE }
/** Entry numbers, as in a printed gamebook. */
export const NUMBER = Object.fromEntries(Object.keys(STORY).map((k, i) => [k, i + 1]))
