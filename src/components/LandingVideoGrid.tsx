
import { useEffect, useRef } from 'react';
import '../styles/landing-video-grid.css';

const videos = [
  {
    title: 'NaijaFix Professionals',
    description: 'Find and hire skilled professionals.',
    src: '/videos/afrinet-01-naijafix.mp4',
  },
  {
    title: 'NaijaTrade Marketplace',
    description: 'Discover products, sellers and stores.',
    src: '/videos/afrinet-02-naijatrade.mp4',
  },
  {
    title: 'Wallet Funding',
    description: 'Fund your AFRINET wallet.',
    src: '/videos/afrinet-03-wallet-funding.mp4',
  },
  {
    title: 'Professional Payouts',
    description: 'Receive earnings for completed work.',
    src: '/videos/afrinet-04-payouts.mp4',
  },
  {
    title: 'Live Chat',
    description: 'Connect directly with customers and sellers.',
    src: '/videos/afrinet-05-live-chat.mp4',
  },
  {
    title: 'Jobs and Opportunities',
    description: 'Find work and connect with clients.',
    src: '/videos/afrinet-06-jobs.mp4',
  },
  {
    title: 'Business Storefronts',
    description: 'Showcase products and grow your business.',
    src: '/videos/afrinet-07-storefronts.mp4',
  },
  {
    title: 'Payments and Transactions',
    description: 'Manage marketplace payment activity.',
    src: '/videos/afrinet-08-payments.mp4',
  },
  {
    title: 'Personal Dashboards',
    description: 'Dedicated dashboards for every account type.',
    src: '/videos/afrinet-09-dashboards.mp4',
  },
];

export default function LandingVideoGrid() {
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);

  useEffect(() => {
    videoRefs.current.forEach((video) => {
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
