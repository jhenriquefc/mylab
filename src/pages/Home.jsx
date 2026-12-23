import Hero from '../components/Hero/Hero';
import './Home.css';

export default function Home({ theme }) {
  return <main className="home-wrapper"><Hero theme={theme} /></main>;
}
