
function Button({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  disabled = false,
}) {
  const baseStyles =
    'rounded-lg px-5 py-3 font-medium transition disabled:cursor-not-allowed disabled:opacity-50'

  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-500',
    secondary:
      'border border-slate-700 bg-slate-800 text-white hover:bg-slate-700',
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]}`}
    >
      {children}
    </button>
  )
}

export default Button
