import '../styles/globals.css';
import Layout from '../components/Layout';

export default function App({ Component, pageProps }) {
  return (
    <Layout title={Component.pageTitle}>
      <Component {...pageProps} />
    </Layout>
  );
}
