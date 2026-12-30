// Fetches the pictures of the hall: the stained glass and the doors.
import { NoColorSpace, SRGBColorSpace, TextureLoader, type Texture } from 'three';
import { LONGEST_LOAD_MS } from '../app/theatre.ts';
import type { Pictures } from './scene/shared.ts';

const tooLate = (address: string): Promise<never> => new Promise((_, fail) => setTimeout(() => fail(new Error(`${address} did not load in time`)), LONGEST_LOAD_MS));

async function load(address: string, isColor: boolean): Promise<Texture> {
  const picture = await Promise.race([new TextureLoader().loadAsync(new URL(address, document.baseURI).href), tooLate(address)]);
  picture.colorSpace = isColor ? SRGBColorSpace : NoColorSpace;
  picture.anisotropy = 4;
  return picture;
}
export async function loadPictures(): Promise<Pictures> {
  const [glass, door, doorForm] = await Promise.all([load('hall-glass.webp', true), load('hall-door.webp', true), load('hall-door-form.webp', false)]);
  return { glass, door, doorForm };
}
