
import { useEffect, useRef } from 'react';
import '../styles/landing-video-grid.css';

const videos = [
  {
    title: 'NaijaFix Professionals',
    description: 'Find and hire skilled professionals.',
    src: '/Create_an_ultra-realistic_cinematic_commercial_3c0dc410.mp4',
  },
  {
    title: 'NaijaTrade Marketplace',
    description: 'Discover products, sellers and stores.',
    src: '/Create_a_premium_realistic_fintech_8787a3d1.mp4',
  },
  {
    title: 'Wallet Funding',
    description: 'Fund your AFRINET wallet.',
    src: '/Create_a_realistic_premium_commercial_04ecc43a.mp4',
  },
  {
    title: 'Professional Payouts',
    description: 'Receive earnings for completed work.',
    src: '/donatello-dfdf2cb9-d797-41d1-8c3c-7ffaee160e3b.mp4',
  },
  {
    title: 'Live Chat',
    description: 'Connect directly with customers and sellers.',
    src: '/Live_chatCreate_a_realistic_cinematic_0e3d4834.mp4',
  },
  {
    title: 'Jobs and Opportunities',
    description: 'Find work and connect with clients.',
    src: '/Young_adults_discovering_work_op…_cc9e36c7.mp4',
  },
  {
    title: 'Business Storefronts',
    description: 'Showcase products and grow your business.',
    src: '/donatello-d4fdeb88-7a38-491d-afd8-15865c30ccdf.mp4',
  },
  {
    title: 'Payments and Transactions',
    description: 'Manage marketplace payment activity.',
    src: '/donatello-a5f4739a-d04c-40f4-ad17-3795e7dd78e5.mp4',
  },
  {
    title: 'Personal Dashboards',
    description: 'Dedicated dashboards for every account type.',
    src: '/Electrician_working_on_electrica…_38615831.mp4',
  },
];

export default function LandingVideoGrid() {
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);

  useEffect(() => {
    current.forEach((video) => {
      if (!video) return;

      video.muted = true;
      video.defaultMuted = true;

      const playAttempt = video.play();

      if (playAttempt) {
        playAttempt.catch(() => {
          // Browser may delay autoplay until it permits playback.
        });
      }
    });
  }, []);

  return (
    <section className="af-opening-video-wall">
      <div className="af-opening-video-heading">
        <span>WELCOME TO AFRINET</span>
        <h1>
          One Platform. <strong>Every Opportunity.</strong>
        </h1>
        <p>
          Discover the services, marketplace and tools available across AFRINET.
        </p>
      </div>

      <div className="af-opening-video-grid">
        {videos.map((video, index) => (
          <article className="af-opening-video-item" key={video.src}>
            <video
              ref={(element) => {
                videoRefs.current[index] = element;
              }}
              src={video.src}
              autoPlay
              muted
              playsInline
              preload="auto"
              controls={false}
              disablePictureInPicture
              aria-label={video.title}
              onEnded={(event) => event.currentTarget.pause()}
            />

            <div className="af-opening-video-caption">
              <h2>{video.title}</h2>
              <p>{video.description}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="af-opening-video-footer">
        Explore everything AFRINET brings together.
      </div>
    </section>
  );
}
