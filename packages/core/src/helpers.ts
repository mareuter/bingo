export function shuffle<T>(array: Array<T>): Array<T> {
  // Fisher-Yates shuffle algorithm
  const newArray = [...array]
  for (let i = newArray.length - 1; i > 0; i--) {
    const j: number = Math.floor(Math.random() * (i + 1))
    const temp = newArray[i]
    newArray[i] = newArray[j]!
    newArray[j] = temp!
  }
  return newArray
}

export function sortScores(scores: Map<string, number>): Map<string, number> {
  const firstSort = new Map([...scores.entries()].sort().reverse())
  const sortedMap = new Map(
    [...firstSort.entries()].sort((a, b) => {
      if (a[0].slice(0, -1) === b[0].slice(0, -1)) {
        if (a[0].at(-1)! > b[0].at(-1)!) {
          return 1
        } else {
          return -1
        }
      } else {
        return 0
      }
    }),
  )
  return sortedMap
}
