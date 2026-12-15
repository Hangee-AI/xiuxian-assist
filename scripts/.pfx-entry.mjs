import * as core from "../vendor/pixelfx/src/core/index.js";
import * as m0 from "../vendor/pixelfx/src/fx/arcane/arcane-beam.js";
import * as m1 from "../vendor/pixelfx/src/fx/arcane/arcane-missiles.js";
import * as m2 from "../vendor/pixelfx/src/fx/arcane/arcane-orb.js";
import * as m3 from "../vendor/pixelfx/src/fx/arcane/blink-in.js";
import * as m4 from "../vendor/pixelfx/src/fx/arcane/blink-out.js";
import * as m5 from "../vendor/pixelfx/src/fx/arcane/magic-circle-cast.js";
import * as m6 from "../vendor/pixelfx/src/fx/arcane/mana-burst.js";
import * as m7 from "../vendor/pixelfx/src/fx/arcane/portal.js";
import * as m8 from "../vendor/pixelfx/src/fx/arcane/rune-circle.js";
import * as m9 from "../vendor/pixelfx/src/fx/arcane/spell-charge.js";
import * as m10 from "../vendor/pixelfx/src/fx/arcane/star-fall.js";
import * as m11 from "../vendor/pixelfx/src/fx/arcane/time-stop.js";
import * as m12 from "../vendor/pixelfx/src/fx/critters/bat.js";
import * as m13 from "../vendor/pixelfx/src/fx/critters/bird.js";
import * as m14 from "../vendor/pixelfx/src/fx/critters/butterfly.js";
import * as m15 from "../vendor/pixelfx/src/fx/critters/eyeball.js";
import * as m16 from "../vendor/pixelfx/src/fx/critters/fish-school.js";
import * as m17 from "../vendor/pixelfx/src/fx/critters/flying-skull.js";
import * as m18 from "../vendor/pixelfx/src/fx/critters/frog.js";
import * as m19 from "../vendor/pixelfx/src/fx/critters/ghost.js";
import * as m20 from "../vendor/pixelfx/src/fx/critters/jellyfish.js";
import * as m21 from "../vendor/pixelfx/src/fx/critters/slime.js";
import * as m22 from "../vendor/pixelfx/src/fx/critters/snake.js";
import * as m23 from "../vendor/pixelfx/src/fx/critters/wisp.js";
import * as m24 from "../vendor/pixelfx/src/fx/explosions/barrel-explosion.js";
import * as m25 from "../vendor/pixelfx/src/fx/explosions/big-explosion.js";
import * as m26 from "../vendor/pixelfx/src/fx/explosions/cartoon-pow.js";
import * as m27 from "../vendor/pixelfx/src/fx/explosions/dirt-explosion.js";
import * as m28 from "../vendor/pixelfx/src/fx/explosions/firework-burst.js";
import * as m29 from "../vendor/pixelfx/src/fx/explosions/firework-rocket.js";
import * as m30 from "../vendor/pixelfx/src/fx/explosions/grenade.js";
import * as m31 from "../vendor/pixelfx/src/fx/explosions/implosion.js";
import * as m32 from "../vendor/pixelfx/src/fx/explosions/nuke.js";
import * as m33 from "../vendor/pixelfx/src/fx/explosions/plasma-explosion.js";
import * as m34 from "../vendor/pixelfx/src/fx/explosions/small-explosion.js";
import * as m35 from "../vendor/pixelfx/src/fx/explosions/smoke-bomb.js";
import * as m36 from "../vendor/pixelfx/src/fx/fire/brazier.js";
import * as m37 from "../vendor/pixelfx/src/fx/fire/campfire.js";
import * as m38 from "../vendor/pixelfx/src/fx/fire/candle.js";
import * as m39 from "../vendor/pixelfx/src/fx/fire/fire-breath.js";
import * as m40 from "../vendor/pixelfx/src/fx/fire/fire-ring.js";
import * as m41 from "../vendor/pixelfx/src/fx/fire/fire-tornado.js";
import * as m42 from "../vendor/pixelfx/src/fx/fire/fireball.js";
import * as m43 from "../vendor/pixelfx/src/fx/fire/flame-pillar.js";
import * as m44 from "../vendor/pixelfx/src/fx/fire/flamethrower.js";
import * as m45 from "../vendor/pixelfx/src/fx/fire/meteor.js";
import * as m46 from "../vendor/pixelfx/src/fx/fire/spirit-flame.js";
import * as m47 from "../vendor/pixelfx/src/fx/fire/torch.js";
import * as m48 from "../vendor/pixelfx/src/fx/holy/blessing.js";
import * as m49 from "../vendor/pixelfx/src/fx/holy/divine-shield.js";
import * as m50 from "../vendor/pixelfx/src/fx/holy/feather-burst.js";
import * as m51 from "../vendor/pixelfx/src/fx/holy/halo.js";
import * as m52 from "../vendor/pixelfx/src/fx/holy/heal-aoe.js";
import * as m53 from "../vendor/pixelfx/src/fx/holy/heal.js";
import * as m54 from "../vendor/pixelfx/src/fx/holy/holy-pillar.js";
import * as m55 from "../vendor/pixelfx/src/fx/holy/resurrection.js";
import * as m56 from "../vendor/pixelfx/src/fx/holy/smite.js";
import * as m57 from "../vendor/pixelfx/src/fx/holy/sunburst.js";
import * as m58 from "../vendor/pixelfx/src/fx/ice/blizzard-vortex.js";
import * as m59 from "../vendor/pixelfx/src/fx/ice/freeze.js";
import * as m60 from "../vendor/pixelfx/src/fx/ice/frost-breath.js";
import * as m61 from "../vendor/pixelfx/src/fx/ice/frost-nova.js";
import * as m62 from "../vendor/pixelfx/src/fx/ice/ice-crystal.js";
import * as m63 from "../vendor/pixelfx/src/fx/ice/ice-lance.js";
import * as m64 from "../vendor/pixelfx/src/fx/ice/ice-shatter.js";
import * as m65 from "../vendor/pixelfx/src/fx/ice/ice-spikes.js";
import * as m66 from "../vendor/pixelfx/src/fx/ice/icicle-fall.js";
import * as m67 from "../vendor/pixelfx/src/fx/ice/snowflake-burst.js";
import * as m68 from "../vendor/pixelfx/src/fx/impacts/blunt-hit.js";
import * as m69 from "../vendor/pixelfx/src/fx/impacts/bullet-impact.js";
import * as m70 from "../vendor/pixelfx/src/fx/impacts/crit-hit.js";
import * as m71 from "../vendor/pixelfx/src/fx/impacts/ground-slam.js";
import * as m72 from "../vendor/pixelfx/src/fx/impacts/heavy-landing.js";
import * as m73 from "../vendor/pixelfx/src/fx/impacts/hit-flash.js";
import * as m74 from "../vendor/pixelfx/src/fx/impacts/hit-spark.js";
import * as m75 from "../vendor/pixelfx/src/fx/impacts/impact-frame.js";
import * as m76 from "../vendor/pixelfx/src/fx/impacts/parry.js";
import * as m77 from "../vendor/pixelfx/src/fx/impacts/ricochet.js";
import * as m78 from "../vendor/pixelfx/src/fx/impacts/shield-block.js";
import * as m79 from "../vendor/pixelfx/src/fx/lightning/ball-lightning.js";
import * as m80 from "../vendor/pixelfx/src/fx/lightning/chain-lightning.js";
import * as m81 from "../vendor/pixelfx/src/fx/lightning/charge-up.js";
import * as m82 from "../vendor/pixelfx/src/fx/lightning/electrified.js";
import * as m83 from "../vendor/pixelfx/src/fx/lightning/lightning-strike.js";
import * as m84 from "../vendor/pixelfx/src/fx/lightning/plasma-ball.js";
import * as m85 from "../vendor/pixelfx/src/fx/lightning/spark-arc.js";
import * as m86 from "../vendor/pixelfx/src/fx/lightning/storm-cloud.js";
import * as m87 from "../vendor/pixelfx/src/fx/lightning/tesla-coil.js";
import * as m88 from "../vendor/pixelfx/src/fx/lightning/thunderclap.js";
import * as m89 from "../vendor/pixelfx/src/fx/lightning/zap-hit.js";
import * as m90 from "../vendor/pixelfx/src/fx/melee/claw-swipe.js";
import * as m91 from "../vendor/pixelfx/src/fx/melee/dagger-flurry.js";
import * as m92 from "../vendor/pixelfx/src/fx/melee/double-slash.js";
import * as m93 from "../vendor/pixelfx/src/fx/melee/hammer-smash.js";
import * as m94 from "../vendor/pixelfx/src/fx/melee/heavy-cleave.js";
import * as m95 from "../vendor/pixelfx/src/fx/melee/scythe-reap.js";
import * as m96 from "../vendor/pixelfx/src/fx/melee/spear-sweep.js";
import * as m97 from "../vendor/pixelfx/src/fx/melee/spin-slash.js";
import * as m98 from "../vendor/pixelfx/src/fx/melee/sword-slash.js";
import * as m99 from "../vendor/pixelfx/src/fx/melee/thrust.js";
import * as m100 from "../vendor/pixelfx/src/fx/melee/uppercut.js";
import * as m101 from "../vendor/pixelfx/src/fx/melee/whip-crack.js";
import * as m102 from "../vendor/pixelfx/src/fx/moves/arrow-shot.js";
import * as m103 from "../vendor/pixelfx/src/fx/moves/dash-strike.js";
import * as m104 from "../vendor/pixelfx/src/fx/moves/earth-stomp.js";
import * as m105 from "../vendor/pixelfx/src/fx/moves/fireball-throw.js";
import * as m106 from "../vendor/pixelfx/src/fx/moves/ground-pound.js";
import * as m107 from "../vendor/pixelfx/src/fx/moves/holy-smite.js";
import * as m108 from "../vendor/pixelfx/src/fx/moves/ice-lance-throw.js";
import * as m109 from "../vendor/pixelfx/src/fx/moves/lightning-call.js";
import * as m110 from "../vendor/pixelfx/src/fx/moves/meteor-call.js";
import * as m111 from "../vendor/pixelfx/src/fx/moves/pistol-shots.js";
import * as m112 from "../vendor/pixelfx/src/fx/moves/rocket-launcher.js";
import * as m113 from "../vendor/pixelfx/src/fx/moves/sword-combo.js";
import * as m114 from "../vendor/pixelfx/src/fx/nature/acid-splash.js";
import * as m115 from "../vendor/pixelfx/src/fx/nature/boulder.js";
import * as m116 from "../vendor/pixelfx/src/fx/nature/earth-spike.js";
import * as m117 from "../vendor/pixelfx/src/fx/nature/healing-bloom.js";
import * as m118 from "../vendor/pixelfx/src/fx/nature/leaf-storm.js";
import * as m119 from "../vendor/pixelfx/src/fx/nature/poison-cloud.js";
import * as m120 from "../vendor/pixelfx/src/fx/nature/quake.js";
import * as m121 from "../vendor/pixelfx/src/fx/nature/root-snare.js";
import * as m122 from "../vendor/pixelfx/src/fx/nature/spore-burst.js";
import * as m123 from "../vendor/pixelfx/src/fx/nature/thorns.js";
import * as m124 from "../vendor/pixelfx/src/fx/nature/tornado.js";
import * as m125 from "../vendor/pixelfx/src/fx/nature/toxic-puddle.js";
import * as m126 from "../vendor/pixelfx/src/fx/nature/vine-whip.js";
import * as m127 from "../vendor/pixelfx/src/fx/pickups/chest-open.js";
import * as m128 from "../vendor/pixelfx/src/fx/pickups/coin-spin.js";
import * as m129 from "../vendor/pixelfx/src/fx/pickups/collect-burst.js";
import * as m130 from "../vendor/pixelfx/src/fx/pickups/crystal-shard.js";
import * as m131 from "../vendor/pixelfx/src/fx/pickups/gem-spin.js";
import * as m132 from "../vendor/pixelfx/src/fx/pickups/heart-pickup.js";
import * as m133 from "../vendor/pixelfx/src/fx/pickups/key-glint.js";
import * as m134 from "../vendor/pixelfx/src/fx/pickups/loot-beam.js";
import * as m135 from "../vendor/pixelfx/src/fx/pickups/potion.js";
import * as m136 from "../vendor/pixelfx/src/fx/pickups/power-star.js";
import * as m137 from "../vendor/pixelfx/src/fx/pickups/xp-orb.js";
import * as m138 from "../vendor/pixelfx/src/fx/projectiles/arrow.js";
import * as m139 from "../vendor/pixelfx/src/fx/projectiles/bullet-tracer.js";
import * as m140 from "../vendor/pixelfx/src/fx/projectiles/cannonball.js";
import * as m141 from "../vendor/pixelfx/src/fx/projectiles/energy-disc.js";
import * as m142 from "../vendor/pixelfx/src/fx/projectiles/flare.js";
import * as m143 from "../vendor/pixelfx/src/fx/projectiles/homing-missile.js";
import * as m144 from "../vendor/pixelfx/src/fx/projectiles/laser-bolt.js";
import * as m145 from "../vendor/pixelfx/src/fx/projectiles/magic-missile.js";
import * as m146 from "../vendor/pixelfx/src/fx/projectiles/muzzle-pistol.js";
import * as m147 from "../vendor/pixelfx/src/fx/projectiles/muzzle-shotgun.js";
import * as m148 from "../vendor/pixelfx/src/fx/projectiles/muzzle-smg.js";
import * as m149 from "../vendor/pixelfx/src/fx/projectiles/plasma-shot.js";
import * as m150 from "../vendor/pixelfx/src/fx/projectiles/rocket.js";
import * as m151 from "../vendor/pixelfx/src/fx/scifi/emp-blast.js";
import * as m152 from "../vendor/pixelfx/src/fx/scifi/energy-core.js";
import * as m153 from "../vendor/pixelfx/src/fx/scifi/force-field.js";
import * as m154 from "../vendor/pixelfx/src/fx/scifi/glitch.js";
import * as m155 from "../vendor/pixelfx/src/fx/scifi/hologram.js";
import * as m156 from "../vendor/pixelfx/src/fx/scifi/jetpack.js";
import * as m157 from "../vendor/pixelfx/src/fx/scifi/laser-grid.js";
import * as m158 from "../vendor/pixelfx/src/fx/scifi/scanner.js";
import * as m159 from "../vendor/pixelfx/src/fx/scifi/teleporter-pad.js";
import * as m160 from "../vendor/pixelfx/src/fx/scifi/tractor-beam.js";
import * as m161 from "../vendor/pixelfx/src/fx/scifi/warp-in.js";
import * as m162 from "../vendor/pixelfx/src/fx/scifi/warp-out.js";
import * as m163 from "../vendor/pixelfx/src/fx/shadow/black-hole.js";
import * as m164 from "../vendor/pixelfx/src/fx/shadow/curse.js";
import * as m165 from "../vendor/pixelfx/src/fx/shadow/dark-explosion.js";
import * as m166 from "../vendor/pixelfx/src/fx/shadow/eclipse.js";
import * as m167 from "../vendor/pixelfx/src/fx/shadow/grasping-hands.js";
import * as m168 from "../vendor/pixelfx/src/fx/shadow/hex-sigil.js";
import * as m169 from "../vendor/pixelfx/src/fx/shadow/life-steal.js";
import * as m170 from "../vendor/pixelfx/src/fx/shadow/necro-skulls.js";
import * as m171 from "../vendor/pixelfx/src/fx/shadow/shadow-flames.js";
import * as m172 from "../vendor/pixelfx/src/fx/shadow/shadow-tendrils.js";
import * as m173 from "../vendor/pixelfx/src/fx/shadow/soul-drain.js";
import * as m174 from "../vendor/pixelfx/src/fx/shadow/void-orb.js";
import * as m175 from "../vendor/pixelfx/src/fx/spawn/coin-drop.js";
import * as m176 from "../vendor/pixelfx/src/fx/spawn/disintegrate.js";
import * as m177 from "../vendor/pixelfx/src/fx/spawn/dissolve-burn.js";
import * as m178 from "../vendor/pixelfx/src/fx/spawn/egg-hatch.js";
import * as m179 from "../vendor/pixelfx/src/fx/spawn/poof.js";
import * as m180 from "../vendor/pixelfx/src/fx/spawn/respawn-beam.js";
import * as m181 from "../vendor/pixelfx/src/fx/spawn/shatter-death.js";
import * as m182 from "../vendor/pixelfx/src/fx/spawn/soul-rise.js";
import * as m183 from "../vendor/pixelfx/src/fx/spawn/spawn-portal.js";
import * as m184 from "../vendor/pixelfx/src/fx/spawn/summon-rise.js";
import * as m185 from "../vendor/pixelfx/src/fx/status/bleeding.js";
import * as m186 from "../vendor/pixelfx/src/fx/status/burning.js";
import * as m187 from "../vendor/pixelfx/src/fx/status/charmed.js";
import * as m188 from "../vendor/pixelfx/src/fx/status/confused.js";
import * as m189 from "../vendor/pixelfx/src/fx/status/cursed.js";
import * as m190 from "../vendor/pixelfx/src/fx/status/frozen.js";
import * as m191 from "../vendor/pixelfx/src/fx/status/haste.js";
import * as m192 from "../vendor/pixelfx/src/fx/status/petrified.js";
import * as m193 from "../vendor/pixelfx/src/fx/status/poisoned.js";
import * as m194 from "../vendor/pixelfx/src/fx/status/rage.js";
import * as m195 from "../vendor/pixelfx/src/fx/status/sleep.js";
import * as m196 from "../vendor/pixelfx/src/fx/status/slowed.js";
import * as m197 from "../vendor/pixelfx/src/fx/status/stunned.js";
import * as m198 from "../vendor/pixelfx/src/fx/transitions/blinds.js";
import * as m199 from "../vendor/pixelfx/src/fx/transitions/burn-away.js";
import * as m200 from "../vendor/pixelfx/src/fx/transitions/crt-off.js";
import * as m201 from "../vendor/pixelfx/src/fx/transitions/diamond-wipe.js";
import * as m202 from "../vendor/pixelfx/src/fx/transitions/glitch-wipe.js";
import * as m203 from "../vendor/pixelfx/src/fx/transitions/iris.js";
import * as m204 from "../vendor/pixelfx/src/fx/transitions/pixel-dissolve.js";
import * as m205 from "../vendor/pixelfx/src/fx/transitions/shatter-wipe.js";
import * as m206 from "../vendor/pixelfx/src/fx/transitions/slash-wipe.js";
import * as m207 from "../vendor/pixelfx/src/fx/transitions/star-iris.js";
import * as m208 from "../vendor/pixelfx/src/fx/ui/achievement.js";
import * as m209 from "../vendor/pixelfx/src/fx/ui/coin-collect.js";
import * as m210 from "../vendor/pixelfx/src/fx/ui/combo-counter.js";
import * as m211 from "../vendor/pixelfx/src/fx/ui/confetti.js";
import * as m212 from "../vendor/pixelfx/src/fx/ui/countdown.js";
import * as m213 from "../vendor/pixelfx/src/fx/ui/crit-number.js";
import * as m214 from "../vendor/pixelfx/src/fx/ui/damage-number.js";
import * as m215 from "../vendor/pixelfx/src/fx/ui/exclamation.js";
import * as m216 from "../vendor/pixelfx/src/fx/ui/health-bar-hit.js";
import * as m217 from "../vendor/pixelfx/src/fx/ui/heart-lost.js";
import * as m218 from "../vendor/pixelfx/src/fx/ui/level-up.js";
import * as m219 from "../vendor/pixelfx/src/fx/ui/quest-complete.js";
import * as m220 from "../vendor/pixelfx/src/fx/water/bubbles.js";
import * as m221 from "../vendor/pixelfx/src/fx/water/drip.js";
import * as m222 from "../vendor/pixelfx/src/fx/water/fountain.js";
import * as m223 from "../vendor/pixelfx/src/fx/water/geyser.js";
import * as m224 from "../vendor/pixelfx/src/fx/water/rain-splash.js";
import * as m225 from "../vendor/pixelfx/src/fx/water/ripples.js";
import * as m226 from "../vendor/pixelfx/src/fx/water/splash.js";
import * as m227 from "../vendor/pixelfx/src/fx/water/water-jet.js";
import * as m228 from "../vendor/pixelfx/src/fx/water/water-orb.js";
import * as m229 from "../vendor/pixelfx/src/fx/water/waterfall.js";
import * as m230 from "../vendor/pixelfx/src/fx/water/wave-crash.js";
import * as m231 from "../vendor/pixelfx/src/fx/water/whirlpool.js";
import * as m232 from "../vendor/pixelfx/src/fx/weather/aurora.js";
import * as m233 from "../vendor/pixelfx/src/fx/weather/blizzard.js";
import * as m234 from "../vendor/pixelfx/src/fx/weather/cherry-blossoms.js";
import * as m235 from "../vendor/pixelfx/src/fx/weather/clouds.js";
import * as m236 from "../vendor/pixelfx/src/fx/weather/falling-leaves.js";
import * as m237 from "../vendor/pixelfx/src/fx/weather/fireflies.js";
import * as m238 from "../vendor/pixelfx/src/fx/weather/fog.js";
import * as m239 from "../vendor/pixelfx/src/fx/weather/god-rays.js";
import * as m240 from "../vendor/pixelfx/src/fx/weather/rain.js";
import * as m241 from "../vendor/pixelfx/src/fx/weather/shooting-stars.js";
import * as m242 from "../vendor/pixelfx/src/fx/weather/snow.js";
import * as m243 from "../vendor/pixelfx/src/fx/weather/storm.js";

const fx = {
  "arcane/arcane-beam": m0,
  "arcane/arcane-missiles": m1,
  "arcane/arcane-orb": m2,
  "arcane/blink-in": m3,
  "arcane/blink-out": m4,
  "arcane/magic-circle-cast": m5,
  "arcane/mana-burst": m6,
  "arcane/portal": m7,
  "arcane/rune-circle": m8,
  "arcane/spell-charge": m9,
  "arcane/star-fall": m10,
  "arcane/time-stop": m11,
  "critters/bat": m12,
  "critters/bird": m13,
  "critters/butterfly": m14,
  "critters/eyeball": m15,
  "critters/fish-school": m16,
  "critters/flying-skull": m17,
  "critters/frog": m18,
  "critters/ghost": m19,
  "critters/jellyfish": m20,
  "critters/slime": m21,
  "critters/snake": m22,
  "critters/wisp": m23,
  "explosions/barrel-explosion": m24,
  "explosions/big-explosion": m25,
  "explosions/cartoon-pow": m26,
  "explosions/dirt-explosion": m27,
  "explosions/firework-burst": m28,
  "explosions/firework-rocket": m29,
  "explosions/grenade": m30,
  "explosions/implosion": m31,
  "explosions/nuke": m32,
  "explosions/plasma-explosion": m33,
  "explosions/small-explosion": m34,
  "explosions/smoke-bomb": m35,
  "fire/brazier": m36,
  "fire/campfire": m37,
  "fire/candle": m38,
  "fire/fire-breath": m39,
  "fire/fire-ring": m40,
  "fire/fire-tornado": m41,
  "fire/fireball": m42,
  "fire/flame-pillar": m43,
  "fire/flamethrower": m44,
  "fire/meteor": m45,
  "fire/spirit-flame": m46,
  "fire/torch": m47,
  "holy/blessing": m48,
  "holy/divine-shield": m49,
  "holy/feather-burst": m50,
  "holy/halo": m51,
  "holy/heal-aoe": m52,
  "holy/heal": m53,
  "holy/holy-pillar": m54,
  "holy/resurrection": m55,
  "holy/smite": m56,
  "holy/sunburst": m57,
  "ice/blizzard-vortex": m58,
  "ice/freeze": m59,
  "ice/frost-breath": m60,
  "ice/frost-nova": m61,
  "ice/ice-crystal": m62,
  "ice/ice-lance": m63,
  "ice/ice-shatter": m64,
  "ice/ice-spikes": m65,
  "ice/icicle-fall": m66,
  "ice/snowflake-burst": m67,
  "impacts/blunt-hit": m68,
  "impacts/bullet-impact": m69,
  "impacts/crit-hit": m70,
  "impacts/ground-slam": m71,
  "impacts/heavy-landing": m72,
  "impacts/hit-flash": m73,
  "impacts/hit-spark": m74,
  "impacts/impact-frame": m75,
  "impacts/parry": m76,
  "impacts/ricochet": m77,
  "impacts/shield-block": m78,
  "lightning/ball-lightning": m79,
  "lightning/chain-lightning": m80,
  "lightning/charge-up": m81,
  "lightning/electrified": m82,
  "lightning/lightning-strike": m83,
  "lightning/plasma-ball": m84,
  "lightning/spark-arc": m85,
  "lightning/storm-cloud": m86,
  "lightning/tesla-coil": m87,
  "lightning/thunderclap": m88,
  "lightning/zap-hit": m89,
  "melee/claw-swipe": m90,
  "melee/dagger-flurry": m91,
  "melee/double-slash": m92,
  "melee/hammer-smash": m93,
  "melee/heavy-cleave": m94,
  "melee/scythe-reap": m95,
  "melee/spear-sweep": m96,
  "melee/spin-slash": m97,
  "melee/sword-slash": m98,
  "melee/thrust": m99,
  "melee/uppercut": m100,
  "melee/whip-crack": m101,
  "moves/arrow-shot": m102,
  "moves/dash-strike": m103,
  "moves/earth-stomp": m104,
  "moves/fireball-throw": m105,
  "moves/ground-pound": m106,
  "moves/holy-smite": m107,
  "moves/ice-lance-throw": m108,
  "moves/lightning-call": m109,
  "moves/meteor-call": m110,
  "moves/pistol-shots": m111,
  "moves/rocket-launcher": m112,
  "moves/sword-combo": m113,
  "nature/acid-splash": m114,
  "nature/boulder": m115,
  "nature/earth-spike": m116,
  "nature/healing-bloom": m117,
  "nature/leaf-storm": m118,
  "nature/poison-cloud": m119,
  "nature/quake": m120,
  "nature/root-snare": m121,
  "nature/spore-burst": m122,
  "nature/thorns": m123,
  "nature/tornado": m124,
  "nature/toxic-puddle": m125,
  "nature/vine-whip": m126,
  "pickups/chest-open": m127,
  "pickups/coin-spin": m128,
  "pickups/collect-burst": m129,
  "pickups/crystal-shard": m130,
  "pickups/gem-spin": m131,
  "pickups/heart-pickup": m132,
  "pickups/key-glint": m133,
  "pickups/loot-beam": m134,
  "pickups/potion": m135,
  "pickups/power-star": m136,
  "pickups/xp-orb": m137,
  "projectiles/arrow": m138,
  "projectiles/bullet-tracer": m139,
  "projectiles/cannonball": m140,
  "projectiles/energy-disc": m141,
  "projectiles/flare": m142,
  "projectiles/homing-missile": m143,
  "projectiles/laser-bolt": m144,
  "projectiles/magic-missile": m145,
  "projectiles/muzzle-pistol": m146,
  "projectiles/muzzle-shotgun": m147,
  "projectiles/muzzle-smg": m148,
  "projectiles/plasma-shot": m149,
  "projectiles/rocket": m150,
  "scifi/emp-blast": m151,
  "scifi/energy-core": m152,
  "scifi/force-field": m153,
  "scifi/glitch": m154,
  "scifi/hologram": m155,
  "scifi/jetpack": m156,
  "scifi/laser-grid": m157,
  "scifi/scanner": m158,
  "scifi/teleporter-pad": m159,
  "scifi/tractor-beam": m160,
  "scifi/warp-in": m161,
  "scifi/warp-out": m162,
  "shadow/black-hole": m163,
  "shadow/curse": m164,
  "shadow/dark-explosion": m165,
  "shadow/eclipse": m166,
  "shadow/grasping-hands": m167,
  "shadow/hex-sigil": m168,
  "shadow/life-steal": m169,
  "shadow/necro-skulls": m170,
  "shadow/shadow-flames": m171,
  "shadow/shadow-tendrils": m172,
  "shadow/soul-drain": m173,
  "shadow/void-orb": m174,
  "spawn/coin-drop": m175,
  "spawn/disintegrate": m176,
  "spawn/dissolve-burn": m177,
  "spawn/egg-hatch": m178,
  "spawn/poof": m179,
  "spawn/respawn-beam": m180,
  "spawn/shatter-death": m181,
  "spawn/soul-rise": m182,
  "spawn/spawn-portal": m183,
  "spawn/summon-rise": m184,
  "status/bleeding": m185,
  "status/burning": m186,
  "status/charmed": m187,
  "status/confused": m188,
  "status/cursed": m189,
  "status/frozen": m190,
  "status/haste": m191,
  "status/petrified": m192,
  "status/poisoned": m193,
  "status/rage": m194,
  "status/sleep": m195,
  "status/slowed": m196,
  "status/stunned": m197,
  "transitions/blinds": m198,
  "transitions/burn-away": m199,
  "transitions/crt-off": m200,
  "transitions/diamond-wipe": m201,
  "transitions/glitch-wipe": m202,
  "transitions/iris": m203,
  "transitions/pixel-dissolve": m204,
  "transitions/shatter-wipe": m205,
  "transitions/slash-wipe": m206,
  "transitions/star-iris": m207,
  "ui/achievement": m208,
  "ui/coin-collect": m209,
  "ui/combo-counter": m210,
  "ui/confetti": m211,
  "ui/countdown": m212,
  "ui/crit-number": m213,
  "ui/damage-number": m214,
  "ui/exclamation": m215,
  "ui/health-bar-hit": m216,
  "ui/heart-lost": m217,
  "ui/level-up": m218,
  "ui/quest-complete": m219,
  "water/bubbles": m220,
  "water/drip": m221,
  "water/fountain": m222,
  "water/geyser": m223,
  "water/rain-splash": m224,
  "water/ripples": m225,
  "water/splash": m226,
  "water/water-jet": m227,
  "water/water-orb": m228,
  "water/waterfall": m229,
  "water/wave-crash": m230,
  "water/whirlpool": m231,
  "weather/aurora": m232,
  "weather/blizzard": m233,
  "weather/cherry-blossoms": m234,
  "weather/clouds": m235,
  "weather/falling-leaves": m236,
  "weather/fireflies": m237,
  "weather/fog": m238,
  "weather/god-rays": m239,
  "weather/rain": m240,
  "weather/shooting-stars": m241,
  "weather/snow": m242,
  "weather/storm": m243,
};

/* 运行期驱动：update / draw / done / stop，忽略演员编排 */
function makeFx(mod, o) {
  var meta = mod.meta || {};
  /* 与库内 createFx 一致：补默认选项，并给需要演员的特效挂一个默认小人 */
  var opts = core.resolveOptions ? core.resolveOptions(meta, o || {}) : Object.assign({}, meta.options || {}, o || {});
  var impl = mod.create ? mod.create(opts) : mod;
  var D = meta.duration || 1;
  var t = 0, stopAt = Infinity, FADE = 0.3;
  return {
    meta: meta,
    options: opts,
    get t() { return t; },
    get fade() { return stopAt === Infinity ? 1 : Math.max(0, 1 - (t - stopAt) / FADE); },
    update: function (dt) {
      t += dt;
      if (!impl.update) return;
      var n = Math.max(1, Math.ceil(dt * 120 - 1e-9));
      for (var k = 0; k < n; k++) impl.update(dt / n, opts);
    },
    draw: function (p, layer) {
      var tt = meta.loop ? t % D : Math.min(t, D);
      p.fade = stopAt === Infinity ? 1 : Math.max(0, 1 - (t - stopAt) / FADE);
      if (layer !== 'front' && impl.drawBack) impl.drawBack(p, tt, opts);
      if (layer !== 'back' && impl.draw) impl.draw(p, tt, opts);
    },
    stop: function () { if (stopAt === Infinity) stopAt = t; },
    done: function () { return t - stopAt >= FADE || t >= D; }
  };
}
window.PFX = { core: core, fx: fx, make: makeFx };
