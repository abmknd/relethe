/**
 * The cast, exported from Figma's `Avatar Image` component set (924:1537).
 *
 * ALL TWENTY-FOUR. The set's variants are named `Type=avatar-elena-voss` and
 * so on; the files here are those exports with the `Type=avatar-` prefix taken
 * off, so a file name is the variant name and nothing has been renamed by
 * hand. Each exports at 72 (Avatar's `xxl`) and scales down; nothing in the
 * product renders one larger.
 *
 * A face here is a claim that Figma drew that person, and now every face in
 * the file is here. The earlier version of this module shipped fourteen and
 * excluded Marcus Webb, Priya Nair and Sofia Mendes as invented. They are not:
 * they are variants of the set, they were simply not placed in any frame that
 * had been read yet. Guessing from placement was the mistake; the component set
 * is the roster.
 *
 * To re-export: open `Avatar Image` 924:1537, export the variants at 1x, drop
 * the PNGs in this folder and strip the `Type=avatar-` prefix. The keys below
 * are the file names.
 */
import abelKant from './abel-kant.png';
import anaDuarte from './ana-duarte.png';
import anikaSharma from './anika-sharma.png';
import anyaKurosawa from './anya-kurosawa.png';
import danielHartmann from './daniel-hartmann.png';
import devitoRamit from './devito-ramit.png';
import eleanorHughes from './eleanor-hughes.png';
import elenaVoss from './elena-voss.png';
import georgeTracy from './george-tracy.png';
import irisMorrow from './iris-morrow.png';
import jeremyBlunt from './jeremy-blunt.png';
import kaiShore from './kai-shore.png';
import laurenShepard from './lauren-shepard.png';
import marcusJin from './marcus-jin.png';
import marcusWebb from './marcus-webb.png';
import mayaFrost from './maya-frost.png';
import montyWei from './monty-wei.png';
import nadiaElAmin from './nadia-el-amin.png';
import priyaNair from './priya-nair.png';
import remiFalade from './remi-falade.png';
import riverCastellano from './river-castellano.png';
import sofiaMendes from './sofia-mendes.png';
import theoLark from './theo-lark.png';
import xandraCorbel from './xandra-corbel.png';

export const AVATARS = {
  'abel-kant': abelKant,
  'ana-duarte': anaDuarte,
  'anika-sharma': anikaSharma,
  'anya-kurosawa': anyaKurosawa,
  'daniel-hartmann': danielHartmann,
  'devito-ramit': devitoRamit,
  'eleanor-hughes': eleanorHughes,
  'elena-voss': elenaVoss,
  'george-tracy': georgeTracy,
  'iris-morrow': irisMorrow,
  'jeremy-blunt': jeremyBlunt,
  'kai-shore': kaiShore,
  'lauren-shepard': laurenShepard,
  'marcus-jin': marcusJin,
  'marcus-webb': marcusWebb,
  'maya-frost': mayaFrost,
  'monty-wei': montyWei,
  'nadia-el-amin': nadiaElAmin,
  'priya-nair': priyaNair,
  'remi-falade': remiFalade,
  'river-castellano': riverCastellano,
  'sofia-mendes': sofiaMendes,
  'theo-lark': theoLark,
  'xandra-corbel': xandraCorbel,
} as const;

export type AvatarName = keyof typeof AVATARS;
