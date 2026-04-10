import React from "react";

const HighestSellingDishChart = ({ data = [], loading, error }) => {
  const maxValue = data.length > 0 ? Math.max(...data.map((item) => item.quantity)) : 0;

  return (
    <div className="restaurant-chart-box">
      <div className="restaurant-section-header">
        <h2>Highest Selling Dishes</h2>
      </div>

      {loading ? (
        <p className="empty-text">Loading chart...</p>
      ) : error ? (
        <p className="empty-text">{error}</p>
      ) : data.length === 0 ? (
        <p className="empty-text">No sales data available</p>
      ) : (
        <div className="dish-chart-list">
          {data.map((item) => {
            const width = maxValue ? (item.quantity / maxValue) * 100 : 0;

            return (
              <div className="dish-chart-row" key={item.name}>
                <div className="dish-chart-label">{item.name}</div>

                <div className="dish-chart-bar-track">
                  <div
                    className="dish-chart-bar-fill"
                    style={{ width: `${width}%` }}
                  />
                </div>

                <div className="dish-chart-value">{item.quantity}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default HighestSellingDishChart;