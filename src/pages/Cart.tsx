import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowLeft,
  Edit,
} from "lucide-react";

const Cart: React.FC = () => {
  const {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    getTotalPrice,
    getTotalItems,
    replaceCart,
  } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Editing state for cart items
  const [editingIndex, setEditingIndex] = React.useState<number | null>(null);
  const [editQuantity, setEditQuantity] = React.useState<number>(1);
  const [editSize, setEditSize] = React.useState<string>("");
  const [editColor, setEditColor] = React.useState<string>("");

  // Undo state
  const [undo, setUndo] = React.useState<null | { items: typeof items; message: string }>(null);
  const undoTimerRef = React.useRef<number | NodeJS.Timeout | null>(null);

  const openEditModal = (index: number) => {
    const item = items[index];
    setEditingIndex(index);
    setEditQuantity(item.quantity);
    setEditSize(item.size);
    setEditColor(item.color);
  };

  const closeEditModal = () => {
    setEditingIndex(null);
  };

  const handleSaveEdit = () => {
    if (editingIndex === null) return;
    const original = items[editingIndex];

    const prevItems = JSON.parse(JSON.stringify(items)) as typeof items;

    // if size/color unchanged, just update quantity
    if (editSize === original.size && editColor === original.color) {
      updateQuantity(
        original.product.id,
        original.size,
        original.color,
        editQuantity
      );
    } else {
      // remove original item and add new variant
      removeItem(original.product.id, original.size, original.color);
      addItem(original.product, editQuantity, editSize, editColor);
    }

    // set undo state
    setUndo({ items: prevItems, message: "تم تعديل العنصر. تراجع؟" });
    if (undoTimerRef.current) {
      try {
        clearTimeout(undoTimerRef.current as any);
      } catch {}
    }
    undoTimerRef.current = setTimeout(() => setUndo(null), 6000);

    closeEditModal();
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    // Navigate to checkout page (to be implemented)
    navigate("/checkout");
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-16">
            <ShoppingBag className="h-24 w-24 text-gray-300 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              سلة التسوق فارغة
            </h1>
            <p className="text-gray-600 mb-8">
              لم تقم بإضافة أي منتجات إلى السلة بعد
            </p>
            <Link
              to="/products"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors inline-flex items-center"
            >
              <ArrowLeft className="h-5 w-5 ml-2" />
              تصفح المنتجات
            </Link>
          </div>
        </div>
        {/* Undo toast */}
        {undo && (
          <div className="fixed bottom-6 left-6 z-50">
            <div className="bg-white shadow-md rounded-md px-4 py-3 flex items-center gap-4">
              <div className="text-sm">{undo.message}</div>
              <button
                onClick={() => {
                  replaceCart(undo.items);
                  setUndo(null);
                  if (undoTimerRef.current) {
                    try {
                      clearTimeout(undoTimerRef.current as any);
                    } catch {}
                  }
                }}
                className="px-3 py-1 bg-blue-600 text-white rounded-md text-sm"
              >
                تراجع
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">سلة التسوق</h1>
          <p className="text-gray-600 mt-2">{getTotalItems()} منتج في السلة</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              {items.map((item, index) => (
                <div
                  key={`${item.product.id}-${item.size}-${item.color}`}
                  className="border-b border-gray-200 last:border-b-0"
                  >
                  <div className="p-6">
                    <div className="flex items-start space-x-4 rtl:space-x-reverse gap-3">
                      {/* Product Image */}
                      <div className="flex-shrink-0">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-20 h-20 object-cover rounded-lg"
                        />
                      </div>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          {item.product.name}
                        </h3>
                        <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                          {item.product.description}
                        </p>
                        <div className="flex items-center space-x-4 rtl:space-x-reverse text-sm text-gray-500 gap-2">
                          <span>المقاس: {item.size}</span>
                          <span>اللون: {item.color}</span>
                        </div>
                      </div>

                      {/* Price and Quantity */}
                      <div className="flex flex-col items-end space-y-4">
                        <div className="text-right">
                          <div className="text-lg font-semibold text-gray-900">
                            {item.product.price} ج.م
                          </div>
                          <div className="text-sm text-gray-500">
                            للقطعة الواحدة
                          </div>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center space-x-2 rtl:space-x-reverse">
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.size,
                                item.color,
                                item.quantity - 1
                              )
                            }
                            className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-8 text-center font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.size,
                                item.color,
                                item.quantity + 1
                              )
                            }
                            className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Edit and Remove Buttons */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEditModal(index)}
                            className="text-gray-600 hover:text-gray-800 transition-colors"
                            aria-label="تعديل عنصر السلة"
                          >
                            <Edit className="h-5 w-5" />
                          </button>

                          <button
                            onClick={() => {
                              const prevItems = JSON.parse(JSON.stringify(items)) as typeof items;
                              removeItem(item.product.id, item.size, item.color);
                              setUndo({ items: prevItems, message: "تم حذف العنصر. تراجع؟" });
                              if (undoTimerRef.current) {
                                try {
                                  clearTimeout(undoTimerRef.current as any);
                                } catch {}
                              }
                              undoTimerRef.current = setTimeout(() => setUndo(null), 6000);
                            }}
                            className="text-red-600 hover:text-red-800 transition-colors"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Edit Item Modal */}
            {editingIndex !== null && (
              <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
                  <h2 className="text-lg font-semibold mb-3">
                    تعديل عنصر السلة
                  </h2>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        المقاس
                      </label>
                      <select
                        value={editSize}
                        onChange={(e) => setEditSize(e.target.value)}
                        className="w-full px-3 py-2 border rounded-md"
                      >
                        {items[editingIndex].product.size.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        اللون
                      </label>
                      <select
                        value={editColor}
                        onChange={(e) => setEditColor(e.target.value)}
                        className="w-full px-3 py-2 border rounded-md"
                      >
                        {items[editingIndex].product.colors.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        الكمية
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setEditQuantity(Math.max(1, editQuantity - 1))
                          }
                          className="w-8 h-8 rounded-full border flex items-center justify-center"
                        >
                          -
                        </button>
                        <span className="w-10 text-center">{editQuantity}</span>
                        <button
                          onClick={() =>
                            setEditQuantity(
                              Math.min(
                                items[editingIndex].product.stock,
                                editQuantity + 1
                              )
                            )
                          }
                          className="w-8 h-8 rounded-full border flex items-center justify-center"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 mt-4">
                      <button
                        onClick={closeEditModal}
                        className="px-4 py-2 border rounded-md"
                      >
                        إلغاء
                      </button>
                      <button
                        onClick={handleSaveEdit}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md"
                      >
                        حفظ
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Clear Cart Button */}
            <div className="mt-4 text-right">
              <button
                onClick={clearCart}
                className="text-red-600 hover:text-red-800 transition-colors"
              >
                مسح السلة بالكامل
              </button>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                ملخص الطلب
              </h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">عدد المنتجات:</span>
                  <span className="font-semibold">{getTotalItems()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">المجموع الفرعي:</span>
                  <span className="font-semibold">{getTotalPrice()} ج.م</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">رسوم التوصيل:</span>
                  <span className="font-semibold">
                    {getTotalPrice() >= 500 ? "مجاني" : "50 ج.م"}
                  </span>
                </div>
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between text-lg font-bold">
                    <span>المجموع الكلي:</span>
                    <span className="text-blue-600">
                      {getTotalPrice() >= 500
                        ? getTotalPrice()
                        : getTotalPrice() + 50}{" "}
                      ج.م
                    </span>
                  </div>
                </div>
              </div>

              {getTotalPrice() < 500 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-6">
                  <p className="text-sm text-yellow-800">
                    أضف {500 - getTotalPrice()} ج.م أخرى للحصول على توصيل مجاني
                  </p>
                </div>
              )}

              <button
                onClick={handleCheckout}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-lg font-semibold transition-colors"
              >
                {isAuthenticated ? "إتمام الطلب" : "تسجيل الدخول لإتمام الطلب"}
              </button>

              <Link
                to="/products"
                className="block w-full text-center mt-4 text-blue-600 hover:text-blue-800 transition-colors"
              >
                متابعة التسوق
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
