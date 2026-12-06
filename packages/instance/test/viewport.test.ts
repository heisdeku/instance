import {describe, expect, it} from 'vitest'
import {dropIndex} from '#instance/studio/helpers/drop-target'
import {fitWidth, zoomAt} from '#instance/studio/helpers/viewport'

describe('canvas viewport', () => {
  it('keeps the world point under the cursor fixed while zooming', () => {
    const view = {originX: 100, originY: 50, zoom: 0.5}
    const point = {x: 400, y: 300}
    const worldBefore = {x: (point.x - view.originX) / view.zoom, y: (point.y - view.originY) / view.zoom}
    const next = zoomAt(view, 2, point)
    expect(next.zoom).toBe(2)
    expect((point.x - next.originX) / next.zoom).toBeCloseTo(worldBefore.x)
    expect((point.y - next.originY) / next.zoom).toBeCloseTo(worldBefore.y)
  })

  it('fits a span centred in the screen without zooming past 100%', () => {
    const wide = fitWidth({x: 0, y: 0, width: 2000}, {width: 1048}, {top: 48, side: 24})
    expect(wide.zoom).toBe(0.5)
    expect(wide.originX).toBe(24)
    expect(wide.originY).toBe(48)

    const narrow = fitWidth({x: 500, y: 200, width: 400}, {width: 1000}, {top: 48, side: 24})
    expect(narrow.zoom).toBe(1)
    expect(narrow.originX + 500 * narrow.zoom).toBe(300)
    expect(narrow.originY + 200 * narrow.zoom).toBe(48)
  })
})

describe('canvas drop index', () => {
  const column = [
    {x: 0, y: 0, width: 100, height: 40},
    {x: 0, y: 50, width: 100, height: 40},
    {x: 0, y: 100, width: 100, height: 40},
  ]

  it('splits a column at each child’s vertical midpoint', () => {
    expect(dropIndex(column, 'y', {x: 50, y: 5})).toBe(0)
    expect(dropIndex(column, 'y', {x: 50, y: 30})).toBe(1)
    expect(dropIndex(column, 'y', {x: 50, y: 75})).toBe(2)
    expect(dropIndex(column, 'y', {x: 50, y: 500})).toBe(3)
  })

  it('splits a row at each child’s horizontal midpoint', () => {
    const row = column.map((box, index) => ({...box, x: index * 110, y: 0}))
    expect(dropIndex(row, 'x', {x: 60, y: 20})).toBe(1)
    expect(dropIndex(row, 'x', {x: 400, y: 20})).toBe(3)
  })

  it('in a grid, lands before or after the nearest cell', () => {
    const grid = [
      {x: 0, y: 0, width: 100, height: 100},
      {x: 110, y: 0, width: 100, height: 100},
      {x: 0, y: 110, width: 100, height: 100},
      {x: 110, y: 110, width: 100, height: 100},
    ]
    expect(dropIndex(grid, 'grid', {x: 20, y: 150})).toBe(2)
    expect(dropIndex(grid, 'grid', {x: 190, y: 150})).toBe(4)
    expect(dropIndex(grid, 'grid', {x: 190, y: 40})).toBe(2)
  })
})
