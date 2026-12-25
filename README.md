<div align="center">

# AWS Student Builders @ PUO

**Build in the Cloud. Learn by Shipping.**

Politeknik Ungku Omar · Campus A · Ipoh, Malaysia

[**Visit the website**](https://puo-aws.vercel.app/) · [Join WhatsApp](https://chat.whatsapp.com/Cnx2h6jBPSyJXhSkpON6By) · [RSVP on Meetup](https://www.meetup.com/aws-sbg-at-politeknik-ungku-omar-campus-a/) · [Instagram](https://www.instagram.com/puo.aws/)

<a href="https://puo-aws.vercel.app/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="docs/light.jpg">
    <img src="docs/dark.jpg" width="100%" alt="PUO chapter homepage with a gold wireframe globe, orbiting blocks and links to join the community">
  </picture>
</a>

[Dark preview](docs/dark.jpg) · [Light preview](docs/light.jpg) · [Chapter team](#chapter-team) · [Local setup](#local-setup) · [Deployment](#deployment)

</div>

## Join the chapter

We are a student-led cloud community at Politeknik Ungku Omar. Our events are free and open to all PUO students. If you are new to AWS, start with a guided workshop. If you already have an idea, bring it to a hackathon and find teammates to build it with.

| Activity | What you can do |
| --- | --- |
| Workshops | Launch an EC2 instance, store objects in S3 and practise AWS CLI commands. |
| Hackathons | Form a team, prototype a solution and present a working demo. |
| Study jams | Work through AWS certification topics and compare answers with other students. |
| Cloud projects | Design, deploy and maintain workloads across cloud, DevOps and AI tracks. |

**Find the next event** — [WhatsApp announcements](https://chat.whatsapp.com/Cnx2h6jBPSyJXhSkpON6By) go out first. Check [Meetup](https://www.meetup.com/aws-sbg-at-politeknik-ungku-omar-campus-a/) for dates and registration. You can also [view the chapter poster](assets/img/poster.jpeg).

**Campus A** · Politeknik Ungku Omar, Jalan Raja Musa Mahadi, 31400 Ipoh, Perak, Malaysia<br>
[Open in Google Maps](https://www.google.com/maps/search/?api=1&query=4.5885%2C101.1234) · 4.5885° N, 101.1234° E

## Chapter team

| Role | Member |
| --- | --- |
| Captain | [Muhammad Hakimi](https://jimmywarnernetwork.com/) |
| Vice Captain | [Muhd Khan](https://jomqr.my/khandev) |
| Secretary | [Shafiq Arif](https://marsshark.my/) |
| Treasurer | [Ashraf Syahmie](https://www.linkedin.com/in/ashraf-syahmi-4aa3a8312/) |
| Team Coordinator | [Amirul Fareez Aiman](https://jomqr.my/reezy) |
| Communications | [Ayyman Eussoueff](https://ayyman.my/) |

## Explore the site

- **Interactive globe** — Move the pointer over the Three.js globe to change the viewing angle. Browsers without WebGL 2 display an animated SVG cloud.
- **Themes** — Use the sun or moon at the bottom right. The browser remembers your choice when local storage is available.
- **Motion** — The pause control stops the globe, flowing gold lines and section effects. The site respects the system’s reduced-motion preference.
- **Sound** — The chapter intro leads into a loop of “Pumped Up Kicks” by Foster the People. If autoplay is blocked, click, tap or press a key. Move the lower-left volume slider to zero to mute.

## Local setup

The site uses HTML, CSS and JavaScript. A built copy of the globe is included, so you can preview the site with Node.js and npm without installing packages or configuring cloud credentials.

```sh
git clone https://github.com/KancilDev/PUO-AWS-student-builder-website.git
cd PUO-AWS-student-builder-website
npm start
```

Open [127.0.0.1:4187](http://127.0.0.1:4187/). Press Ctrl+C to stop the local server.

### Editing the website

| Change | Source |
| --- | --- |
| Chapter copy, links, events, officers and map | [index.html](index.html) |
| Layout, branding and mobile navigation | [styles.css](assets/css/styles.css) · [main.js](assets/js/main.js) |
| Gold waves, stars and section animation | [flight.js](assets/js/flight.js) · [flight.css](assets/css/flight.css) |
| Colour schemes, theme switch and sound | [theme.css](assets/css/theme.css) · [theme.js](assets/js/theme.js) |
| Globe geometry, lighting and orbit paths | [hero.js](hero.js) |
| Logos, poster and sound files | [Images](assets/img/) · [Audio](assets/audio/) |
| Local server and deployment | [server.cjs](server.cjs) · [publish.cjs](publish.cjs) · [vercel.json](vercel.json) |

After editing `hero.js`, install the locked dependencies and rebuild with esbuild.

```sh
npm ci
npm run build
```

Commit both `hero.js` and the generated `assets/js/globe.js`. The production build publishes the checked-in bundle directly.

## Deployment

[Production on Vercel](https://puo-aws.vercel.app/) tracks the [main branch](https://github.com/KancilDev/PUO-AWS-student-builder-website/commits/main/). The project runs `node publish.cjs` and serves `dist/`. This copies the homepage and static assets without running the local Node server. The README and preview images stay outside the public site bundle.

Before opening a pull request, run `node publish.cjs` and confirm that `dist/index.html` and `dist/assets/` exist. Check both themes, the mobile menu, event links, audio volume and motion controls. Include screenshots for visual changes. After merging, check the Vercel status on the commit and verify the live page.

[Report a bug or suggest an improvement](https://github.com/KancilDev/PUO-AWS-student-builder-website/issues)

## Credits and usage

The globe uses [Three.js](assets/js/three-LICENSE.txt). Interface icons use [Lucide](assets/js/lucide-LICENSE.txt). Inter and JetBrains Mono load from Google Fonts.

Third-party music, logos and event artwork belong to their respective rights holders. Confirm permissions before reusing or redistributing these assets. Replace the soundtrack with music you are authorised to publish when adapting this project.

AWS Student Builders @ PUO is a student-led community at Politeknik Ungku Omar. It is not an official AWS or Amazon entity.
