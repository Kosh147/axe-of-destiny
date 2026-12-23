import { describe, expect, it } from 'vitest';
import { newsScene, sceneUrl, type SceneKind } from './scenes';

const KINDS: SceneKind[] = ['raid', 'sack', 'burn', 'settle', 'victory', 'defeat', 'slain', 'lair', 'serpent', 'drowned', 'quest', 'war', 'peace', 'envoy', 'triumph', 'lament'];

describe('Event pictures', () => {
  it('has a picture for every kind of event', () => {
    expect(KINDS.filter((k) => !sceneUrl(k))).toEqual([]);
  });
  it('picks the picture that fits the news', () => {
    const of = (...m: string[]) => newsScene(m);
    expect(of('Taxes from your settlements: +42 gold.')).toBeNull();
    expect(of('Bjorn burned Birka!')).toBe('burn');
    expect(of('Bjorn burned a ship of yours left on the shore.')).toBeNull();
    expect(of('Bjorn sacked Birka!')).toBe('sack');
    expect(of('Bjorn seized Birka!')).toBe('sack');
    expect(of('Bjorn raided Birka!')).toBe('raid');
    expect(of('Bjorn has declared war on you!')).toBe('war');
    expect(of('Bjorn has declared war on Freydis.')).toBeNull();
    expect(of('Bjorn accepted your offer of peace.')).toBe('peace');
    expect(of('Bjorn accepted your offer of trade.')).toBeNull();
    expect(of('Bjorn attacked Birka: we were defeated.')).toBe('defeat');
    expect(of('Bjorn attacked Birka: we held.')).toBeNull();
    // The loss of a town outweighs the declaration that came with it.
    expect(of('Bjorn has declared war on you!', 'Bjorn burned Birka!')).toBe('burn');
  });
});
