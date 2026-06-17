import { CATEGORY_COLORS } from '../utils/elementColors'

export default function ElementCard({ element, onClick, isSelected }) {
  const bg = CATEGORY_COLORS[element.category] || '#636e72'

  return (
    <div
      className={`element-cell${isSelected ? ' selected' : ''}`}
      style={{
        gridRow: element.grid_row,
        gridColumn: element.grid_col,
        background: bg + 'cc',    // slight transparency
      }}
      onClick={() => onClick(element)}
      title={`${element.name_sr} (${element.name})`}
    >
      <span className="el-number">{element.atomic_number}</span>
      <span className="el-symbol">{element.symbol}</span>
      <span className="el-name">{element.name_sr}</span>
    </div>
  )
}

