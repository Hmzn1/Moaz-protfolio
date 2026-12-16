import { createElement, useEffect, useRef, useState } from 'react';
import { Image, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { Asset } from 'expo-asset';
import { content } from './content';
import Cursor from './Cursor';
import AmbientAudio from './AmbientAudio';
import Background from './Background';
import Duo from './Duo';
import Loader from './Loader';
import Magnet from './Magnet';
import Reveal from './Reveal';
import NavGlow from './NavGlow';
import { ICONS, INSTAGRAM, WHATSAPP } from './icons';

// Two colours only: midnight navy and off-white. Depth comes from the off-white at lower opacity.
const NAVY = '#0B132B';
const WHITE = '#F8FAFC';
const t = {
  bg: NAVY,
  surface: 'rgba(248,250,252,0.05)',
  surfaceHover: 'rgba(248,250,252,0.08)',
  line: 'rgba(248,250,252,0.15)',
  text: WHITE,
  body: 'rgba(248,250,252,0.8)',
  muted: 'rgba(248,250,252,0.6)',
  white: WHITE,
  navy: NAVY,
  font: 'Lato, system-ui, -apple-system, "Segoe UI", sans-serif',
  max: 1120,
};
const NAV_H = 68;

const NAV = [['Home', 'home'], ['Portfolio', 'portfolio'], ['Services', 'services'], ['About me', 'about'], ['Contact me', 'contact']];
const SHORT = { HTML5: 'HTML', CSS3: 'CSS', JavaScript: 'JS', 'Node.js': 'Node', 'Express.js': 'Exp', MongoDB: 'DB', JWT: 'JWT', 'Socket.io': 'IO', 'React Native': 'RN' };
// Logo in the skill ring (inline SVG on web); other platforms and unknown skills keep the short text.
// Brand colours for the logos (the one deliberate exception to the two-colour palette). Express, JWT and Socket.io are black in their brand, so they stay off-white.
const BRAND = { HTML5: '#E34F26', CSS3: '#663399', JavaScript: '#F7DF1E', 'Node.js': '#5FA04E', MongoDB: '#47A248', 'React Native': '#61DAFB' };
const Logo = ({ name }) => (Platform.OS === 'web' && ICONS[name]
  ? createElement('svg', { viewBox: '0 0 24 24', width: 38, height: 38, fill: BRAND[name] || t.white, role: 'img', 'aria-hidden': true }, createElement('path', { d: ICONS[name] }))
  : <Text style={s.skillText}>{SHORT[name] || name.slice(0, 3)}</Text>);

// Frame around a section: outline, inner hairline, corner brackets, and a diamond on the top and bottom edges. Off-white at set opacities only.
function Frame({ children }) {
  const corner = (pos, r) => <View pointerEvents="none" style={[s.corner, pos, r]} />;
  const gem = (pos) => <View pointerEvents="none" style={[s.gem, pos]} />;
  return (
    <View style={s.frameWrap}>
      {/* Pressable only to get hover state; it is not focusable and takes no part in accessibility */}
      <Pressable accessible={false} focusable={false} style={({ hovered }) => [s.frame, hovered && s.frameHot]}>
        {({ hovered }) => (
          <>
            <View pointerEvents="none" style={[s.frameInner, hovered && { borderColor: 'rgba(248,250,252,0.22)' }]} />
            {corner({ top: -1, left: -1 }, { borderTopWidth: 2, borderLeftWidth: 2, borderTopLeftRadius: 22 })}
            {corner({ top: -1, right: -1 }, { borderTopWidth: 2, borderRightWidth: 2, borderTopRightRadius: 22 })}
            {corner({ bottom: -1, left: -1 }, { borderBottomWidth: 2, borderLeftWidth: 2, borderBottomLeftRadius: 22 })}
            {corner({ bottom: -1, right: -1 }, { borderBottomWidth: 2, borderRightWidth: 2, borderBottomRightRadius: 22 })}
            {gem({ top: -6 })}
            {gem({ bottom: -6 })}
            {children}
          </>
        )}
      </Pressable>
    </View>
  );
}

const IG = 'https://www.instagram.com/moazamr_12/';
// Icon-only link for the navbar and menu.
function IconLink({ label, path, href }) {
  return (
    <Magnet reach={18} pull={0.3} max={6}>
      <Pressable accessibilityRole="link" accessibilityLabel={`${label}, opens in a new tab`} onPress={() => Linking.openURL(href)} style={({ focused, hovered }) => [s.ig, hovered && s.igHot, focused && s.focus]}>
        {Platform.OS === 'web' ? createElement('svg', { viewBox: '0 0 24 24', width: 20, height: 20, fill: t.white, 'aria-hidden': true }, createElement('path', { d: path })) : <Text style={s.navText}>{label.slice(0, 2)}</Text>}
      </Pressable>
    </Magnet>
  );
}
const WA = (content.contact.find((x) => x.label === 'WhatsApp') || {}).href;
const SOCIAL = [['Instagram', INSTAGRAM, IG], WA ? ['WhatsApp', WHATSAPP, WA] : null].filter(Boolean);

function Btn({ label, onPress, solid, glow }) {
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  return (
    <Magnet>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        onHoverIn={() => setHover(true)}
        onHoverOut={() => setHover(false)}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        style={({ pressed }) => [s.btn, solid ? s.btnSolid : s.btnGhost, solid && hover && { backgroundColor: 'rgba(248,250,252,0.88)' }, !solid && hover && { backgroundColor: 'rgba(248,250,252,0.08)' }, hover && glow && s.btnGlow, pressed && { transform: [{ scale: 0.96 }] }, focus && s.focus]}
      >
        <Text style={[s.btnText, solid && { color: t.navy }]}>{label}</Text>
      </Pressable>
    </Magnet>
  );
}

function Head({ title, sub }) {
  return (
    <Reveal style={{ alignItems: 'center', marginBottom: 40 }}>
      <Text accessibilityRole="header" style={s.h2}>{title}</Text>
      {sub ? <Text style={[s.body, { textAlign: 'center', marginTop: 10 }]}>{sub}</Text> : null}
    </Reveal>
  );
}

function Field({ label, ...rest }) {
  const [focus, setFocus] = useState(false);
  return (
    <TextInput
      accessibilityLabel={label}
      placeholder={label}
      placeholderTextColor={t.muted}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      style={[s.input, focus && s.focus, rest.multiline && { height: 140, textAlignVertical: 'top' }]}
      {...rest}
    />
  );
}

const open = (href) => href && Linking.openURL(href);

// Own component so typing re-renders only the form, not the whole page.
function ContactForm({ wide }) {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [copied, setCopied] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const copy = () => navigator.clipboard?.writeText('eng.moaz00@gmail.com').then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }).catch(() => {});
  const send = () => {
    const body = `${form.message}\n\n${form.name} (${form.email})`;
    open(`mailto:eng.moaz00@gmail.com?subject=${encodeURIComponent(form.subject || 'Hello Moaz')}&body=${encodeURIComponent(body)}`);
  };
  return (
    <>
      <View style={[wide && s.row, { gap: 16, alignItems: 'stretch' }]}>
        <View style={{ flex: 1 }}><Field label="Your name" value={form.name} onChangeText={set('name')} /></View>
        <View style={{ flex: 1 }}><Field label="Your email" keyboardType="email-address" value={form.email} onChangeText={set('email')} /></View>
      </View>
      <View style={{ height: 16 }} />
      <Field label="Subject" value={form.subject} onChangeText={set('subject')} />
      <View style={{ height: 16 }} />
      <Field label="Message" multiline value={form.message} onChangeText={set('message')} />
      <View style={[s.actions, { justifyContent: 'center' }]}>
        {content.contact.filter((x) => x.label === 'WhatsApp').map((x) => <Btn key={x.label} solid glow label={x.label} onPress={() => open(x.href)} />)}
        <Btn glow label="Send by email" onPress={send} />
        {Platform.OS === 'web' && <Btn glow label={copied ? 'Copied!' : 'Copy email'} onPress={copy} />}
        {content.contact.filter((x) => x.label === 'Instagram').map((x) => <Btn key={x.label} glow label={x.label} onPress={() => open(x.href)} />)}
      </View>
    </>
  );
}

// Card picture: native lazy-loaded <img> on web (RN Image has no lazy loading), Image elsewhere.
function Pic({ src, height, fit, alt }) {
  if (Platform.OS !== 'web') return <Image source={src} style={{ width: '100%', height }} resizeMode={fit} />;
  return createElement('img', { src: Asset.fromModule(src).uri, alt, loading: 'lazy', decoding: 'async', draggable: false, style: { width: '100%', height, objectFit: fit, display: 'block' } });
}

export default function App() {
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const scroller = useRef(null);
  const ys = useRef({});
  const c = content;
  const [filter, setFilter] = useState('All');
  const [zoom, setZoom] = useState(null);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState('home');
  const go = (id) => { setMenu(false); scroller.current?.scrollTo({ y: Math.max(0, (ys.current[id] ?? 0) - NAV_H), animated: true }); };
  const spy = (e) => {
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
    const y = contentOffset.y + NAV_H + 80;
    let cur = 'home';
    for (const [, id] of NAV) if ((ys.current[id] ?? Infinity) <= y) cur = id;
    if (contentOffset.y + layoutMeasurement.height >= contentSize.height - 4) cur = 'contact';
    setActive(cur);
  };
  const mark = (id) => (e) => { ys.current[id] = e.nativeEvent.layout.y; };
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    let m = document.querySelector('meta[name=theme-color]');
    if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); }
    m.content = NAVY;
    document.documentElement.style.backgroundColor = NAVY;
  }, []);
  useEffect(() => { if (wide) setMenu(false); }, [wide]);

  const items = [
    ...c.projects.map((x) => ({ ...x, kind: 'Websites' })),
    ...c.certificates.map((x) => ({ title: x.title, text: `${x.issuer} ${x.year}`, kind: 'Certificates', image: x.image })),
  ];
  const shown = filter === 'All' ? items : items.filter((x) => x.kind === filter);
  const cols = wide ? 3 : width >= 600 ? 2 : 1;
  const cell = { width: `${100 / cols - 2}%`, flexGrow: 1 };

  return (
    <View style={s.page}>
      <Background />
      <Cursor />
      <Modal visible={!!zoom} transparent animationType="fade" onRequestClose={() => setZoom(null)}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close certificate" onPress={() => setZoom(null)} style={s.lightbox}>
          {zoom && <Image source={zoom} style={{ width: '100%', height: '100%' }} resizeMode="contain" />}
          <Text style={s.close}>Close</Text>
        </Pressable>
      </Modal>
      <View style={s.nav}>
        <NavGlow />
        <View style={[s.container, s.navRow]}>
          <Pressable accessibilityRole="link" accessibilityLabel="Moaz, home" onPress={() => go('home')} style={({ focused }) => focused && s.focus}>
            <Text style={s.logo}>MOAZ</Text>
          </Pressable>
          {wide ? (
            <>
              <View style={s.navLinks}>
                {NAV.map(([label, id]) => (
                  <Magnet key={id} reach={18} pull={0.3} max={6}>
                    <Pressable accessibilityRole="link" accessibilityState={{ selected: active === id }} onPress={() => go(id)} style={({ focused, hovered }) => [s.navLink, active === id && s.navOn, hovered && s.navHot, focused && s.focus]}>
                      {({ hovered }) => <Text style={[s.navText, (active === id || hovered) && { color: t.white }, active === id && { fontWeight: '700' }]}>{label}</Text>}
                    </Pressable>
                  </Magnet>
                ))}
                {SOCIAL.map(([label, path, href]) => <IconLink key={label} label={label} path={path} href={href} />)}
              </View>
              <Btn solid label="Let’s Work Together" onPress={() => go('contact')} />
            </>
          ) : (
            <Pressable accessibilityRole="button" accessibilityLabel={menu ? 'Close menu' : 'Open menu'} accessibilityState={{ expanded: menu }} onPress={() => setMenu(!menu)} style={({ focused }) => [s.burger, focused && s.focus]}>
              <View style={[s.bar, menu && { transform: [{ translateY: 8 }, { rotate: '45deg' }] }]} />
              <View style={[s.bar, menu && { opacity: 0 }]} />
              <View style={[s.bar, menu && { transform: [{ translateY: -8 }, { rotate: '-45deg' }] }]} />
            </Pressable>
          )}
        </View>
        {!wide && menu && (
          <View style={s.menu}>
            {NAV.map(([label, id]) => (
              <Magnet key={id} block reach={18} pull={0.15} max={5}>
                <Pressable accessibilityRole="link" accessibilityState={{ selected: active === id }} onPress={() => go(id)} style={({ focused, hovered }) => [s.menuItem, active === id && s.menuOn, hovered && s.navHot, focused && s.focus]}>
                  {({ hovered }) => <Text style={[s.menuText, (active === id || hovered) && { color: t.white }, active === id && { fontWeight: '700' }]}>{label}</Text>}
                </Pressable>
              </Magnet>
            ))}
            <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 4, paddingTop: 8 }}>
              {SOCIAL.map(([label, path, href]) => <IconLink key={label} label={label} path={path} href={href} />)}
            </View>
          </View>
        )}
      </View>
      <ScrollView ref={scroller} style={{ flex: 1, zIndex: 1 }} onScroll={spy} scrollEventThrottle={16}>
        {/* Home */}
        <View onLayout={mark('home')} style={s.hero}>
          <Frame>
          <View style={[s.container, wide && s.row, { gap: 48 }]}>
            <Reveal from="left" style={{ flex: 1, minWidth: 0 }}>
              <Text style={s.hi}>Hi, I’m</Text>
              <Text style={s.name}>Moaz Amr Mohamed</Text>
              <Text accessibilityRole="header" style={[s.role, !wide && { fontSize: 44, lineHeight: 50 }]}>Full-Stack Web Developer</Text>
              <Text style={[s.body, { marginTop: 16, maxWidth: 480 }]}>{c.pitch}</Text>
              <View style={s.actions}>
                <Btn solid label="Let’s Work Together" onPress={() => go('contact')} />
                <Btn label="View my work" onPress={() => go('portfolio')} />
              </View>
            </Reveal>
            <Reveal from="right" delay={150}><Duo ring bw={require('./imgs/moaz-bw.webp')} color={require('./imgs/moaz-color.webp')} width={wide ? 440 : Math.min(width - 84, 360)} /></Reveal>
          </View>
          </Frame>
        </View>

        {/* Portfolio */}
        <View onLayout={mark('portfolio')} style={s.section}>
          <Frame>
          <View style={s.container}>
            <Head title="Portfolio" sub="Projects and certificates." />
            <Reveal style={s.tabs}>
              {['All', 'Websites', 'Certificates'].map((f) => (
                <Pressable key={f} accessibilityRole="button" onPress={() => setFilter(f)} style={({ focused }) => [s.tab, filter === f && s.tabOn, focused && s.focus]}>
                  <Text style={[s.tabText, filter === f && { color: t.navy }]}>{f}</Text>
                </Pressable>
              ))}
            </Reveal>
            <View style={s.wrap}>
              {shown.map((x, i) => (
                <Reveal key={x.title} delay={(i % 2) * 120} style={wide ? { width: '48%', flexGrow: 1 } : { width: '100%' }}>
                <Pressable accessibilityRole={x.href || x.kind === 'Certificates' ? 'button' : undefined} accessibilityLabel={x.kind === 'Certificates' ? `View ${x.title} full size` : undefined} onPress={() => (x.kind === 'Certificates' ? setZoom(x.image) : open(x.href))} style={({ hovered }) => [s.card, { flex: 1, padding: 0, overflow: 'hidden' }, hovered && s.cardHot]}>
                  {x.image ? <Pic src={x.image} alt={x.title} height={x.kind === 'Certificates' ? 360 : 220} fit={x.kind === 'Certificates' ? 'contain' : 'cover'} /> : <View style={[s.certTile]}><Text style={s.certTileText}>Certificate</Text></View>}
                  <View style={{ padding: 24 }}>
                    <Text style={s.kind}>{x.kind}</Text>
                    <Text style={s.h3}>{x.title}</Text>
                    <Text style={s.cardBody}>{x.text}</Text>
                  </View>
                </Pressable>
                </Reveal>
              ))}
            </View>
          </View>
          </Frame>
        </View>

        {/* Services */}
        <View onLayout={mark('services')} style={s.section}>
          <Frame>
          <View style={s.container}>
            <Head title="Services" sub="What I can build for you." />
            <View style={s.wrap}>
              {c.services.map((x, i) => (
                <Reveal key={x.title} delay={(i % cols) * 100} style={cell}>
                <Pressable accessible={false} focusable={false} style={({ hovered }) => [s.card, { flex: 1 }, hovered && s.cardHot]}>
                  {({ hovered }) => (
                    <>
                      <View style={[s.icon, hovered && { borderColor: 'rgba(248,250,252,0.6)' }]}><Text style={s.iconText}>{String(i + 1).padStart(2, '0')}</Text></View>
                      <Text style={s.h3}>{x.title}</Text>
                      <Text style={s.cardBody}>{x.text}</Text>
                    </>
                  )}
                </Pressable>
                </Reveal>
              ))}
            </View>
          </View>
          </Frame>
        </View>

        {/* About */}
        <View onLayout={mark('about')} style={s.section}>
          <Frame>
          <View style={s.container}>
            <Head title="About me" />
            <View style={[wide && s.row, { gap: 48, alignItems: wide ? 'center' : 'stretch' }]}>
              <Reveal from="left" style={{ alignSelf: 'center' }}><Duo ring bw={require('./imgs/moaz-bw.webp')} color={require('./imgs/moaz-color.webp')} width={wide ? 380 : Math.min(width - 84, 340)} /></Reveal>
              <Reveal from="right" delay={120} style={{ flex: 1, minWidth: 0 }}>
                <Text style={[s.body, { maxWidth: 'none' }]}>{c.about}</Text>
                <Text style={[s.h3, { marginTop: 24 }]}>{c.statement}</Text>
                <View style={s.actions}><Btn solid label="Contact me" onPress={() => go('contact')} /></View>
              </Reveal>
            </View>
          </View>
          </Frame>
        </View>

        {/* Skills */}
        <View style={[s.section, { paddingVertical: 24 }]}>
          <Frame>
          <View style={s.container}>
            <Head title="Skills" sub="Technologies I work with." />
            <View style={s.rings}>
            {c.skills.map((x, i) => (
              <Reveal key={x} from="scale" delay={i * 60}>
              <Magnet reach={10} pull={0.4} max={16}>
                <Pressable accessible={false} focusable={false} style={({ hovered }) => ({ alignItems: 'center', width: 96, transform: [{ scale: hovered ? 1.14 : 1 }], transitionProperty: 'transform', transitionDuration: '220ms' })}>
                  {({ hovered }) => (
                    <>
                      <View style={[s.skill, hovered && s.skillHot]}><Logo name={x} /></View>
                      <Text style={[s.skillLabel, hovered && { color: t.white }]}>{x}</Text>
                    </>
                  )}
                </Pressable>
              </Magnet>
              </Reveal>
            ))}
            </View>
          </View>
          </Frame>
        </View>

        {/* Contact */}
        <View onLayout={mark('contact')} style={s.section}>
          <Frame>
          <View style={[s.container, { maxWidth: 760 }]}>
            <Head title="Contact me" sub="Tell me what you need built. I reply to every message. Or email me directly: eng.moaz00@gmail.com" />
            <Reveal delay={80}>
            <ContactForm wide={wide} />
            </Reveal>
          </View>
          </Frame>
        </View>

        <View style={s.footer}>
          <Reveal style={[s.container, { alignItems: 'center', gap: 12 }]}>
            <Text style={s.logo}>MOAZ</Text>
            <Text style={s.cardBody}>Web developer. Let's build something that matters.</Text>
            {/* credit here: add a music credit line if the track needs one (CC BY) */}
          </Reveal>
        </View>
      </ScrollView>
      <AmbientAudio />
      <Loader />
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: t.bg, isolation: 'isolate', fontFamily: t.font },
  container: { width: '100%', maxWidth: t.max, alignSelf: 'center', paddingHorizontal: 24 },
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 20 },
  nav: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20, backgroundColor: 'rgba(11,19,43,0.92)', borderBottomWidth: 1, borderBottomColor: t.line },
  navRow: { height: NAV_H, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  burger: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', gap: 6 },
  bar: { width: 24, height: 2, borderRadius: 1, backgroundColor: t.white, transitionProperty: 'transform, opacity', transitionDuration: '200ms' },
  menu: { paddingHorizontal: 24, paddingBottom: 16 },
  menuItem: { transitionProperty: 'background-color, box-shadow', transitionDuration: '200ms', paddingVertical: 14, paddingHorizontal: 12, borderRadius: 8, minHeight: 48, justifyContent: 'center' },
  menuOn: { backgroundColor: t.surfaceHover },
  menuText: { color: t.body, fontSize: 18, fontFamily: t.font },
  igHot: { backgroundColor: t.surfaceHover, boxShadow: '0 0 18px rgba(248,250,252,0.35), 0 0 6px rgba(248,250,252,0.25), inset 0 0 10px rgba(248,250,252,0.1)' },
  ig: { transitionProperty: 'background-color, box-shadow', transitionDuration: '220ms', width: 40, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  navOn: { backgroundColor: t.surface },
  navHot: { backgroundColor: t.surfaceHover, boxShadow: '0 0 16px rgba(248,250,252,0.22), inset 0 0 8px rgba(248,250,252,0.06)' },
  logo: { color: t.white, fontSize: 22, fontWeight: '900', letterSpacing: 1, fontFamily: t.font },
  navLinks: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  navLink: { transitionProperty: 'background-color, box-shadow', transitionDuration: '200ms', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
  navText: { color: t.body, fontSize: 15, fontFamily: t.font },
  hero: { paddingTop: NAV_H + 20, paddingBottom: 20 },
  hi: { color: t.muted, fontSize: 18, fontFamily: t.font },
  name: { color: t.text, fontSize: 24, fontWeight: '700', marginTop: 4, fontFamily: t.font },
  role: { color: t.white, fontSize: 68, lineHeight: 74, fontWeight: '900', marginTop: 4, fontFamily: t.font },
  section: { paddingVertical: 20 },
  frameWrap: { width: '100%', maxWidth: 1240, alignSelf: 'center', paddingHorizontal: 12 },
  frame: { borderWidth: 1, borderColor: 'rgba(248,250,252,0.22)', borderRadius: 22, paddingVertical: 64, transitionProperty: 'border-color, box-shadow', transitionDuration: '300ms' },
  frameHot: { borderColor: 'rgba(248,250,252,0.5)', boxShadow: '0 0 28px rgba(248,250,252,0.14), inset 0 0 36px rgba(248,250,252,0.05)' },
  frameInner: { position: 'absolute', top: 8, left: 8, right: 8, bottom: 8, borderWidth: 1, borderColor: t.surfaceHover, borderRadius: 15 },
  corner: { position: 'absolute', width: 40, height: 40, borderColor: t.white },
  gem: { position: 'absolute', alignSelf: 'center', width: 11, height: 11, backgroundColor: t.navy, borderWidth: 1.5, borderColor: t.white, transform: [{ rotate: '45deg' }] },
  h2: { color: t.text, fontSize: 38, lineHeight: 44, fontWeight: '900', fontFamily: t.font },
  h3: { color: t.text, fontSize: 20, lineHeight: 26, fontWeight: '700', marginBottom: 8, fontFamily: t.font },
  body: { color: t.body, fontSize: 17, lineHeight: 28, maxWidth: 640, fontFamily: t.font },
  cardBody: { color: t.body, fontSize: 16, lineHeight: 25, fontFamily: t.font },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 28 },
  btn: { transitionProperty: 'background-color, box-shadow, transform', transitionDuration: '220ms', paddingVertical: 12, paddingHorizontal: 26, borderRadius: 6, borderWidth: 1, borderColor: t.white },
  btnGlow: { boxShadow: '0 0 22px rgba(248,250,252,0.4), 0 0 6px rgba(248,250,252,0.3)' },
  btnSolid: { backgroundColor: t.white },
  btnGhost: { backgroundColor: 'transparent' },
  btnText: { color: t.text, fontSize: 16, fontWeight: '700', fontFamily: t.font },
  focus: { outlineWidth: 2, outlineStyle: 'solid', outlineColor: t.white, outlineOffset: 2 },
    card: { backgroundColor: t.surface, borderWidth: 1, borderColor: t.line, borderRadius: 12, padding: 28, transitionProperty: 'border-color, box-shadow, background-color', transitionDuration: '250ms' },
  cardHot: { backgroundColor: t.surfaceHover, borderColor: 'rgba(248,250,252,0.45)', boxShadow: '0 0 22px rgba(248,250,252,0.12), inset 0 0 24px rgba(248,250,252,0.04)' },
  icon: { width: 48, height: 48, borderRadius: 10, borderWidth: 1, borderColor: t.line, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  iconText: { color: t.white, fontWeight: '900', fontSize: 16, fontFamily: t.font },
    rings: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16 },
  skill: { transitionProperty: 'background-color, box-shadow', transitionDuration: '220ms', width: 76, height: 76, borderRadius: 999, borderWidth: 3, borderColor: t.white, alignItems: 'center', justifyContent: 'center' },
  skillHot: { backgroundColor: t.surfaceHover, boxShadow: '0 0 20px rgba(248,250,252,0.35), 0 0 6px rgba(248,250,252,0.25), inset 0 0 14px rgba(248,250,252,0.12)' },
  skillText: { color: t.text, fontWeight: '900', fontSize: 16, fontFamily: t.font },
  skillLabel: { color: t.muted, fontSize: 14, marginTop: 10, textAlign: 'center', fontFamily: t.font },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: 32 },
  tab: { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 6, borderWidth: 1, borderColor: t.line, backgroundColor: t.surface },
  tabOn: { backgroundColor: t.white, borderColor: t.white },
  tabText: { color: t.text, fontSize: 15, fontWeight: '700', fontFamily: t.font },
  kind: { color: t.muted, fontSize: 14, fontWeight: '700', marginBottom: 6, fontFamily: t.font },
  certTile: { height: 220, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center' },
  certTileText: { color: t.white, fontSize: 28, fontWeight: '900', fontFamily: t.font },
  input: { backgroundColor: t.surface, borderWidth: 1, borderColor: t.line, borderRadius: 8, color: t.text, paddingVertical: 14, paddingHorizontal: 16, fontSize: 16, fontFamily: t.font },
  lightbox: { flex: 1, backgroundColor: 'rgba(11,19,43,0.94)', padding: 24, justifyContent: 'center' },
  close: { position: 'absolute', top: 20, right: 24, color: t.text, fontSize: 16, fontWeight: '700', fontFamily: t.font },
  footer: { borderTopWidth: 1, borderTopColor: t.line, paddingTop: 40, paddingBottom: 88 },
});
