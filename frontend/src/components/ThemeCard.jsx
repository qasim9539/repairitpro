import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../redux/cartSlice';

const BASE_URL = 'http://localhost:5000';

const ThemeCard = ({ theme }) => {
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);
  const isInCart = cartItems.some(item => item._id === theme._id);

  const handlePreview = () => {
    window.open(theme.previewUrl, '_blank');
  };

  const handleDownload = () => {
    if (theme.isFree) {
      window.open(theme.downloadUrl, '_blank');
    } else {
      dispatch(addToCart(theme));
    }
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http')) return imagePath;
    return `${BASE_URL}${imagePath}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 group">
      {/* Image Container */}
      <div className="relative overflow-hidden">
        <img
          src={getImageUrl(theme.image)}
          alt={theme.name}
          className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
          <button
            onClick={handlePreview}
            className="bg-white text-gray-800 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition"
          >
            Preview
          </button>
        </div>
        {/* Free Badge */}
        {theme.isFree && (
          <span className="absolute top-3 left-3 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
            Free
          </span>
        )}
        {/* In Cart Badge */}
        {isInCart && (
          <span className="absolute top-3 right-3 bg-primary text-white px-3 py-1 rounded-full text-sm font-medium">
            In Cart
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="text-lg font-semibold text-gray-800 mb-2 truncate">
          {theme.name}
        </h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {theme.description}
        </p>

        {/* Tags */}
        {theme.tags && theme.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {theme.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Price and Actions */}
        <div className="flex items-center justify-between">
          <div className="text-xl font-bold text-primary">
            {theme.isFree ? 'Free' : `£${theme.price.toFixed(2)}`}
          </div>
          <div className="flex gap-2">
            <button
              onClick={handlePreview}
              className="text-gray-600 hover:text-primary px-3 py-2 rounded-lg border border-gray-200 hover:border-primary transition text-sm"
            >
              Preview
            </button>
            <button
              onClick={handleDownload}
              disabled={isInCart && !theme.isFree}
              className={`px-4 py-2 rounded-lg transition text-sm font-medium ${
                isInCart && !theme.isFree
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-primary text-white hover:bg-secondary'
              }`}
            >
              {theme.isFree ? 'Download' : isInCart ? 'Added' : 'Buy Now'}
            </button>
          </div>
        </div>

        {/* Downloads count */}
        <div className="mt-3 text-xs text-gray-500">
          {theme.downloads} downloads
        </div>
      </div>
    </div>
  );
};

export default ThemeCard;
