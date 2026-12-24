import About from './pages/About';
import Cart from './pages/Cart';
import Contact from './pages/Contact';
import FAQ from './pages/FAQ';
import Home from './pages/Home';
import HowItWorks from './pages/HowItWorks';
import OrderConfirmed from './pages/OrderConfirmed';
import Prelaunch from './pages/Prelaunch';
import Privacy from './pages/Privacy';
import Product from './pages/Product';
import Shop from './pages/Shop';
import __Layout from './Layout.jsx';
import { storeOpen } from './lib/store-open';

const STORE_PAGES = {
    "About": About,
    "Cart": Cart,
    "Contact": Contact,
    "FAQ": FAQ,
    "Home": Home,
    "HowItWorks": HowItWorks,
    "OrderConfirmed": OrderConfirmed,
    "Privacy": Privacy,
    "Product": Product,
    "Shop": Shop,
}

// Until the store opens, its pages describe kits that do not exist yet.
const PRELAUNCH_PAGES = {
    "Home": Prelaunch,
    "Contact": Contact,
    "Privacy": Privacy,
}

export const PAGES = storeOpen ? STORE_PAGES : PRELAUNCH_PAGES;

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};
