import { describe, expect, it } from 'vitest';
import { parsePaging } from './paging';

const parse = (qs: string) => parsePaging(new URLSearchParams(qs));

describe('parsePaging', () => {
  it('defaults to page 1 of 50', () => {
    expect(parse('')).toEqual({ page: 1, pageSize: 50, skip: 0, take: 50 });
  });
  it('computes skip from page and pageSize', () => {
    expect(parse('page=3&pageSize=9')).toEqual({ page: 3, pageSize: 9, skip: 18, take: 9 });
  });
  it('clamps bad and oversized values', () => {
    expect(parse('page=-2&pageSize=5000')).toMatchObject({ page: 1, pageSize: 100 });
    expect(parse('page=abc&pageSize=0')).toMatchObject({ page: 1, pageSize: 50 });
  });
});
