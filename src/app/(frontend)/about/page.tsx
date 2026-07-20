import { Fragment } from 'react'
import Image from 'next/image'
import { MobileHamburger } from '../components/MobileHamburger'
import { ContactForm } from '../components/ContactForm'

const logos: { src: string; alt: string }[] = [
  { src: '/logos/76th-emmys-gold-logo 1.png', alt: 'Emmy Awards' },
  { src: '/logos/Peabody_Awards_idqmkUud5B_1 1.png', alt: 'Peabody Awards' },
  { src: '/logos/SXSW_Logo_5 1.png', alt: 'SXSW' },
  { src: '/logos/images 1.png', alt: 'Chicago International Film Festival' },
  { src: '/logos/Jackson+Wild+Primary+White 1.png', alt: 'Jackson Wild' },
  { src: '/logos/Wildscreen_Wordmark-Frame-White.png 1.png', alt: 'Wildscreen' },
  {
    src: '/logos/Xx6CdzqTnuxICsiEYz9E_Banff26_logoDates_white 1.png',
    alt: 'Banff World Media Festival',
  },
  { src: '/logos/image 1.png', alt: 'CPB' },
]

const portraits: { src: string; origin: 'left' | 'center' | 'right' }[] = [
  { src: '/portraits/608+Portraits+52.webp', origin: 'left' },
  { src: '/portraits/IMG_0507.webp', origin: 'right' },
  { src: '/portraits/IMG_6028+_281_29+_281_29.webp', origin: 'left' },
  { src: '/portraits/Mark+Mannucci.webp', origin: 'center' },
  { src: '/portraits/MONA_Spring_21.webp', origin: 'center' },
  { src: '/portraits/Ricciardi_01.webp', origin: 'right' },
]

// Awards ledger: tally count + description (card--tally rows).
const awards: { count: number; label: string }[] = [
  { count: 3, label: 'News & Documentary Emmy Awards' },
  { count: 1, label: 'Primetime Emmy Award' },
  { count: 18, label: 'Emmy Nominations' },
  { count: 1, label: 'Television Academy Honors Award' },
  { count: 1, label: 'Wildscreen Award, Best People and Wildlife Film' },
  { count: 1, label: 'Jackson Wildlife Award, Outstanding Achievement' },
  { count: 4, label: 'Daytime Entertainment Emmy Awards' },
  { count: 4, label: 'Peabody Awards' },
  { count: 2, label: 'Webby Nominations' },
  { count: 1, label: 'SXSW, Audience Award' },
  { count: 1, label: 'BANFF, Best Mountain Wildlife and Natural History Award' },
  { count: 15, label: 'New York Emmy Awards' },
  { count: 2, label: 'Gold Hugo Awards' },
  { count: 1, label: 'Wildscreen Panda Award, Best Series' },
]

export default async function About() {
  return (
    <div className="page min-h-screen">
      <MobileHamburger />
      <div className="column">
        <div className="page-sections">
          <div className="grid grid-cols-3 md:grid-cols-6 gap-[calc(var(--u)/2)]">
            {portraits.map(({ src, origin }) => (
              <Image
                key={src}
                src={src}
                alt=""
                width={120}
                height={120}
                className="img-frame object-cover h-[calc(var(--u)*4)] w-full select-none"
                style={{ objectPosition: origin }}
              />
            ))}
          </div>

          <section className="card card--prose">
            <div className='card__header'>
              <h1 className="m-0 font-normal">-about</h1>
            </div>
            <div className="card__body">
              <p>
                Mark Mannucci and Jon Halperin have been collaborating since 2007. In the past 14
                years, through their company, Room 608, Jon and Mark have made films and series for
                Amazon, YouTube, Netflix, Vox, PBS, PBS Digital, ITVS, The Atlantic, TED, The World,
                History, and National Geographic. Their work has been screened at festivals around
                the world and In 2017, they won a National News and Documentary Emmy for Best
                Science film for A Year In Space. Collectively, in their careers, they have won two
                Peabody Awards, eight Emmys, and have been nominated another 18 times. Their most
                recent series, Breaking the Deadlock, has been nominated for two Emmys. Teams at
                Room 608 can produce anything from vertical animated shorts to multimillion dollar
                international co-productions.
              </p>
            </div>
          </section>

          <section aria-label="Awards">
            <div className="card card--tally">
            <div className='card__header'>
              <h1 className="m-0 font-normal">-awards</h1>
            </div>
              <div className="card__body">
                {awards.map(({ count, label }) => (
                  <Fragment key={label}>
                    <span className="card__count">{count}</span>
                    <span>{label}</span>
                  </Fragment>
                ))}
              </div>
            </div>
            {/* Festival logos: one quiet monochrome row below the ledger. */}
          </section>
          <ContactForm />
            <div className="mt-[var(--u)] justify-between flex flex-wrap items-center gap-[calc(var(--u)/2)]">
              {logos.map(({ src, alt }) => (
                <Image
                  key={src}
                  src={src}
                  alt={alt}
                  width={120}
                  height={60}
                  className="h-[var(--u)] w-auto object-contain select-none invert mix-blend-darken opacity-70"
                />
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}
