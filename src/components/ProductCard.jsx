export default function ProductCard({
  product,
  quantity,
  favorite,
  onIncrement,
  onDecrement,
  onRemove,
  onToggleFavorite,
}) {
  const selected = quantity > 0
  const liked = favorite?.liked ?? false
  const likeCount = favorite?.count ?? product.initialLikes
  const style = { "--soul-color": product.color }

  return (
    <article
      className={`product-card${selected ? " is-selected" : ""}`}
      style={style}
    >
      <div className="product-image">
        <img
          src={product.image}
          alt={`Lata ${product.name}, sabor ${product.flavor}`}
        />
      </div>
      <div className="soul-line" />
      <div className="product-info">
        <div className="personality">
          <img src={product.soulImage} alt="" width="12" height="12" />
          <span>{product.personality}</span>
        </div>
        <div className="product-heading">
          <div>
            <h3>{product.name}</h3>
            <p>{product.flavor} · sabor sugerido</p>
          </div>
          <div className="favorite-control">
            <button
              className={`favorite-button${liked ? " is-liked" : ""}`}
              type="button"
              onClick={() => onToggleFavorite(product.id)}
              aria-label={
                liked
                  ? `Remover ${product.name} dos favoritos`
                  : `Favoritar ${product.name}`
              }
              aria-pressed={liked}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 20.5 3.7 12.7C-1.2 7.8 5.8.1 12 6.2 18.2.1 25.2 7.8 20.3 12.7L12 20.5Z" />
              </svg>
            </button>
            <small className="favorite-count" aria-live="polite">
              {likeCount} {likeCount === 1 ? "alma gostou" : "almas gostaram"}{" "}
              desse produto
            </small>
          </div>
        </div>
        <div className="price">
          <strong>
            {product.price.toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </strong>
          <small>/ lata</small>
        </div>

        {selected ? (
          <div className="product-selection">
            <div className="quantity-control">
              <button
                type="button"
                onClick={() => onDecrement(product.id)}
                aria-label={`Remover uma unidade de ${product.name}`}
              >
                −
              </button>
              <span>
                <b>{quantity}</b>
                <small>Selecionada ✓</small>
              </span>
              <button
                type="button"
                onClick={() => onIncrement(product.id)}
                aria-label={`Adicionar uma unidade de ${product.name}`}
              >
                +
              </button>
            </div>
            <button
              className="remove-product"
              type="button"
              onClick={() => onRemove(product.id)}
            >
              Remover da seleção
            </button>
          </div>
        ) : (
          <button
            className="select-product"
            type="button"
            onClick={() => onIncrement(product.id)}
            aria-pressed="false"
          >
            <span>Escolher esta alma</span>
            <b>+</b>
          </button>
        )}
      </div>
    </article>
  )
}
