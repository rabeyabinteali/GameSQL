/* SQL Quest challenge bank. Add new challenges to this array as the site grows. */
window.SQL_QUEST_CHALLENGES = [
  {
    id: "b1-first-query", number: "01", level: "Beginner", xp: 50,
    title: "Your First SQL Query", subtitle: "Select the information your manager needs.",
    topics: ["SELECT", "FROM"], estimated: "5 min",
    prompt: "<p>You have joined the People Operations team. Your manager needs a quick list of employee names and their salaries.</p><p>The database contains an <code>employees</code> table with employee details.</p>",
    task: "Return only the employee name and salary for every employee. Name the output columns exactly <code>employee_name</code> and <code>salary</code>.",
    hint: "Use SELECT to choose the two columns, and FROM to tell SQL which table contains them.",
    setup: `
      CREATE TABLE employees (employee_id INTEGER, name TEXT, department TEXT, salary INTEGER);
      INSERT INTO employees VALUES
      (1,'Aisha','Marketing',42000),(2,'Daniel','IT',58000),(3,'Mina','Finance',51000),
      (4,'Omar','IT',64000),(5,'Rafi','Operations',46000),(6,'Lena','Marketing',49000);
    `,
    tables: [{name:"employees",columns:[["employee_id","INTEGER"],["name","TEXT"],["department","TEXT"],["salary","INTEGER"]]}],
    expected: {columns:["employee_name","salary"], rows:[["Aisha",42000],["Daniel",58000],["Mina",51000],["Omar",64000],["Rafi",46000],["Lena",49000]], ordered:false},
    solution: "SELECT name AS employee_name, salary\nFROM employees;",
    explanation: "SELECT chooses the columns you want to see. FROM identifies the table. The AS keyword gives the output column a clear name."
  },
  {
    id: "b2-filter-records", number: "02", level: "Beginner", xp: 50,
    title: "Filter the Records", subtitle: "Find the IT employees earning more than 50,000.",
    topics: ["WHERE", "ORDER BY"], estimated: "7 min",
    prompt: "<p>The HR team is reviewing salaries in the IT department. They only want employees whose salary is above 50,000, with the highest-paid employee shown first.</p>",
    task: "Return <code>name</code> and <code>salary</code> for IT employees earning more than 50,000. Sort by salary from highest to lowest.",
    hint: "Use WHERE with two conditions. Combine them with AND, then sort using ORDER BY ... DESC.",
    setup: `
      CREATE TABLE employees (employee_id INTEGER, name TEXT, department TEXT, salary INTEGER);
      INSERT INTO employees VALUES
      (1,'Aisha','Marketing',42000),(2,'Daniel','IT',58000),(3,'Mina','Finance',51000),
      (4,'Omar','IT',64000),(5,'Rafi','Operations',46000),(6,'Lena','IT',49000),
      (7,'Noah','IT',72000);
    `,
    tables: [{name:"employees",columns:[["employee_id","INTEGER"],["name","TEXT"],["department","TEXT"],["salary","INTEGER"]]}],
    expected: {columns:["name","salary"], rows:[["Noah",72000],["Omar",64000],["Daniel",58000]], ordered:true},
    solution: "SELECT name, salary\nFROM employees\nWHERE department = 'IT' AND salary > 50000\nORDER BY salary DESC;",
    explanation: "WHERE filters rows before they are returned. AND means both conditions must be true. DESC sorts from largest to smallest."
  },
  {
    id: "i1-connect-tables", number: "03", level: "Intermediate", xp: 100,
    title: "Connect the Tables", subtitle: "Combine customer details with their orders.",
    topics: ["INNER JOIN", "ON"], estimated: "10 min",
    prompt: "<p>The sales team stores customer information and order information in separate tables. They need one report showing who placed each order.</p><p>Use the matching customer ID to connect the two tables.</p>",
    task: "Return <code>customer_name</code>, <code>order_id</code>, and <code>order_total</code>. Show each order once, sorted by order total from highest to lowest.",
    hint: "Join customers to orders using customer_id. The matching key appears in both tables.",
    setup: `
      CREATE TABLE customers (customer_id INTEGER, customer_name TEXT, city TEXT);
      CREATE TABLE orders (order_id INTEGER, customer_id INTEGER, order_total REAL);
      INSERT INTO customers VALUES
      (1,'Amira','Dhaka'),(2,'Ben','Chattogram'),(3,'Chen','Dhaka'),(4,'Diya','Sylhet');
      INSERT INTO orders VALUES
      (101,1,250.00),(102,2,480.00),(103,1,125.00),(104,3,700.00),(105,4,320.00);
    `,
    tables: [
      {name:"customers",columns:[["customer_id","INTEGER"],["customer_name","TEXT"],["city","TEXT"]]},
      {name:"orders",columns:[["order_id","INTEGER"],["customer_id","INTEGER"],["order_total","REAL"]]}
    ],
    expected: {columns:["customer_name","order_id","order_total"], rows:[["Chen",104,700],["Ben",102,480],["Diya",105,320],["Amira",101,250],["Amira",103,125]], ordered:true},
    solution: "SELECT c.customer_name, o.order_id, o.order_total\nFROM customers AS c\nINNER JOIN orders AS o\n  ON c.customer_id = o.customer_id\nORDER BY o.order_total DESC;",
    explanation: "INNER JOIN returns rows where the join key matches in both tables. Table aliases (c and o) make column references shorter and clearer."
  },
  {
    id: "i2-sales-summary", number: "04", level: "Intermediate", xp: 100,
    title: "Build a Sales Summary", subtitle: "Aggregate revenue and keep only strong categories.",
    topics: ["GROUP BY", "HAVING", "SUM"], estimated: "12 min",
    prompt: "<p>You are preparing a category performance report. The business wants total revenue for each product category, but only categories generating more than 500 in revenue should appear.</p>",
    task: "Return <code>category</code> and <code>total_revenue</code>. Include only categories whose total revenue is greater than 500, sorted from highest revenue to lowest.",
    hint: "GROUP BY creates one group per category. Use SUM(revenue), and use HAVING to filter the grouped totals.",
    setup: `
      CREATE TABLE sales (sale_id INTEGER, category TEXT, revenue REAL);
      INSERT INTO sales VALUES
      (1,'Electronics',420),(2,'Furniture',300),(3,'Electronics',380),
      (4,'Books',150),(5,'Furniture',260),(6,'Books',220),
      (7,'Clothing',190),(8,'Electronics',250),(9,'Clothing',170);
    `,
    tables: [{name:"sales",columns:[["sale_id","INTEGER"],["category","TEXT"],["revenue","REAL"]]}],
    expected: {columns:["category","total_revenue"], rows:[["Electronics",1050],["Furniture",560]], ordered:true},
    solution: "SELECT category, SUM(revenue) AS total_revenue\nFROM sales\nGROUP BY category\nHAVING SUM(revenue) > 500\nORDER BY total_revenue DESC;",
    explanation: "GROUP BY creates category-level groups. SUM calculates revenue within each group. HAVING filters groups after aggregation; WHERE filters individual rows before grouping."
  },
  {
    id: "a1-above-average", number: "05", level: "Advanced", xp: 150,
    title: "Customers Above Average", subtitle: "Use a CTE to compare customer spending.",
    topics: ["CTE", "Subquery", "AVG"], estimated: "15 min",
    prompt: "<p>The growth team wants to identify high-value customers. First calculate each customer's total spending, then compare each total with the average customer spending.</p>",
    task: "Return <code>customer_name</code> and <code>total_spent</code> for customers whose total spending is strictly above the average total spending across all customers. Sort highest spending first.",
    hint: "Use a CTE to calculate one total per customer. Then compare each total with a scalar subquery that calculates AVG(total_spent).",
    setup: `
      CREATE TABLE customers (customer_id INTEGER, customer_name TEXT);
      CREATE TABLE orders (order_id INTEGER, customer_id INTEGER, amount REAL);
      INSERT INTO customers VALUES (1,'Ava'),(2,'Bilal'),(3,'Cara'),(4,'Drew'),(5,'Eshan');
      INSERT INTO orders VALUES
      (1,1,100),(2,1,150),(3,2,80),(4,2,70),(5,3,300),
      (6,4,50),(7,4,60),(8,5,220),(9,5,180);
    `,
    tables: [
      {name:"customers",columns:[["customer_id","INTEGER"],["customer_name","TEXT"]]},
      {name:"orders",columns:[["order_id","INTEGER"],["customer_id","INTEGER"],["amount","REAL"]]}
    ],
    expected: {columns:["customer_name","total_spent"], rows:[["Eshan",400],["Cara",300],["Ava",250]], ordered:true},
    solution: "WITH customer_totals AS (\n  SELECT c.customer_id, c.customer_name,\n         SUM(o.amount) AS total_spent\n  FROM customers c\n  JOIN orders o ON o.customer_id = c.customer_id\n  GROUP BY c.customer_id, c.customer_name\n)\nSELECT customer_name, total_spent\nFROM customer_totals\nWHERE total_spent > (SELECT AVG(total_spent) FROM customer_totals)\nORDER BY total_spent DESC;",
    explanation: "The CTE calculates a reusable customer-level summary. The subquery calculates the average of those customer totals. The outer query keeps only customers above that average."
  },
  {
    id: "a2-rank-employees", number: "06", level: "Advanced", xp: 150,
    title: "Rank the Salespeople", subtitle: "Rank salaries within each department.",
    topics: ["RANK", "PARTITION BY", "Window functions"], estimated: "15 min",
    prompt: "<p>HR wants to compare employees within their own departments. A company-wide ranking would not be useful, so each department needs its own salary ranking.</p>",
    task: "Return <code>employee_name</code>, <code>department</code>, <code>salary</code>, and <code>salary_rank</code>. Rank highest salary as 1 within each department. Sort by department, then rank.",
    hint: "Use RANK() OVER (...). PARTITION BY restarts the ranking for each department.",
    setup: `
      CREATE TABLE employees (employee_id INTEGER, employee_name TEXT, department TEXT, salary INTEGER);
      INSERT INTO employees VALUES
      (1,'Ari','Sales',62000),(2,'Bea','Sales',71000),(3,'Cal','Sales',71000),
      (4,'Dee','IT',85000),(5,'Eli','IT',79000),(6,'Fay','IT',92000),
      (7,'Gus','Finance',68000),(8,'Hal','Finance',74000);
    `,
    tables: [{name:"employees",columns:[["employee_id","INTEGER"],["employee_name","TEXT"],["department","TEXT"],["salary","INTEGER"]]}],
    expected: {columns:["employee_name","department","salary","salary_rank"], rows:[
      ["Hal","Finance",74000,1],["Gus","Finance",68000,2],
      ["Fay","IT",92000,1],["Dee","IT",85000,2],["Eli","IT",79000,3],
      ["Bea","Sales",71000,1],["Cal","Sales",71000,1],["Ari","Sales",62000,3]
    ], ordered:true},
    solution: "SELECT employee_name, department, salary,\n       RANK() OVER (\n         PARTITION BY department\n         ORDER BY salary DESC\n       ) AS salary_rank\nFROM employees\nORDER BY department, salary_rank, employee_name;",
    explanation: "RANK is a window function. PARTITION BY creates an independent ranking for each department. Tied salaries receive the same rank, and the next rank is skipped."
  },
  {
    id: "e1-consecutive-months", number: "07", level: "Expert", xp: 250,
    title: "Find Consecutive-Month Customers", subtitle: "Detect repeat purchasing behaviour with LAG.",
    topics: ["CTE", "LAG", "Date functions"], estimated: "20 min",
    prompt: "<p>The retention team wants to find customers who placed at least one order in two consecutive calendar months. Multiple orders in the same month should count as one active month.</p>",
    task: "Return <code>customer_name</code> and <code>repeat_month</code> for every month in which a customer purchased and also purchased in the immediately previous calendar month. Sort by month, then customer name.",
    hint: "First create distinct customer-month pairs. Then use LAG(month) partitioned by customer. Compare the previous month with the calendar month immediately before the current one.",
    setup: `
      CREATE TABLE customers (customer_id INTEGER, customer_name TEXT);
      CREATE TABLE orders (order_id INTEGER, customer_id INTEGER, order_date TEXT, amount REAL);
      INSERT INTO customers VALUES (1,'Maya'),(2,'Noah'),(3,'Ava'),(4,'Liam'),(5,'Mia');
      INSERT INTO orders VALUES
      (1,1,'2025-01-12',40),(2,1,'2025-02-03',55),(3,1,'2025-04-08',30),
      (4,2,'2025-01-20',20),(5,2,'2025-03-10',25),
      (6,3,'2025-02-02',70),(7,3,'2025-03-17',60),
      (8,4,'2025-03-09',45),(9,4,'2025-04-11',65),
      (10,5,'2025-01-02',15),(11,5,'2025-02-18',25),(12,5,'2025-03-21',35),
      (13,5,'2025-03-25',10);
    `,
    tables: [
      {name:"customers",columns:[["customer_id","INTEGER"],["customer_name","TEXT"]]},
      {name:"orders",columns:[["order_id","INTEGER"],["customer_id","INTEGER"],["order_date","TEXT"],["amount","REAL"]]}
    ],
    expected: {columns:["customer_name","repeat_month"], rows:[
      ["Maya","2025-02"],["Mia","2025-02"],["Ava","2025-03"],["Mia","2025-03"],["Liam","2025-04"]
    ], ordered:true},
    solution: "WITH customer_months AS (\n  SELECT DISTINCT customer_id,\n         strftime('%Y-%m', order_date) AS month\n  FROM orders\n), month_history AS (\n  SELECT customer_id, month,\n         LAG(month) OVER (\n           PARTITION BY customer_id ORDER BY month\n         ) AS previous_month\n  FROM customer_months\n)\nSELECT c.customer_name, h.month AS repeat_month\nFROM month_history h\nJOIN customers c ON c.customer_id = h.customer_id\nWHERE h.previous_month = strftime('%Y-%m', date(h.month || '-01', '-1 month'))\nORDER BY h.month, c.customer_name;",
    explanation: "The first CTE removes duplicate orders within a month. LAG looks at the previous active month for each customer. The date expression checks that it is the immediately preceding calendar month, not merely an earlier month."
  },
  {
    id: "e2-top-product-region", number: "08", level: "Expert", xp: 250,
    title: "Top Product in Every Region", subtitle: "Combine aggregation with partitioned ranking.",
    topics: ["CTE", "RANK", "GROUP BY"], estimated: "20 min",
    prompt: "<p>The commercial director wants to know which product generates the most revenue in each region. If two products tie for first place, both must be included.</p>",
    task: "Return <code>region</code>, <code>product</code>, <code>revenue</code>, and <code>revenue_rank</code>. Show only the top-ranked product or products in each region. Sort by region and product.",
    hint: "Aggregate revenue by region and product first. Then apply RANK() partitioned by region and filter to rank 1 in an outer query.",
    setup: `
      CREATE TABLE sales (sale_id INTEGER, region TEXT, product TEXT, revenue REAL);
      INSERT INTO sales VALUES
      (1,'East','Laptop',500),(2,'East','Phone',700),(3,'East','Tablet',200),
      (4,'East','Laptop',300),(5,'West','Laptop',400),(6,'West','Phone',300),
      (7,'West','Tablet',700),(8,'West','Tablet',100),
      (9,'North','Laptop',600),(10,'North','Phone',600),(11,'North','Tablet',250);
    `,
    tables: [{name:"sales",columns:[["sale_id","INTEGER"],["region","TEXT"],["product","TEXT"],["revenue","REAL"]]}],
    expected: {columns:["region","product","revenue","revenue_rank"], rows:[
      ["East","Laptop",800,1],["North","Laptop",600,1],["North","Phone",600,1],["West","Tablet",800,1]
    ], ordered:true},
    solution: "WITH product_revenue AS (\n  SELECT region, product, SUM(revenue) AS revenue\n  FROM sales\n  GROUP BY region, product\n), ranked_products AS (\n  SELECT region, product, revenue,\n         RANK() OVER (\n           PARTITION BY region ORDER BY revenue DESC\n         ) AS revenue_rank\n  FROM product_revenue\n)\nSELECT region, product, revenue, revenue_rank\nFROM ranked_products\nWHERE revenue_rank = 1\nORDER BY region, product;",
    explanation: "The first CTE calculates total revenue per region-product pair. The second assigns a ranking separately within each region. RANK preserves ties, so every product tied for first is returned."
  },
  {
    id: "m1-org-hierarchy", number: "09", level: "Master", xp: 400,
    title: "Map the Organisation", subtitle: "Traverse a reporting hierarchy recursively.",
    topics: ["Recursive CTE", "UNION ALL", "Hierarchy"], estimated: "25 min",
    prompt: "<p>You are building an organisation chart. Each employee has a manager_id that points to another employee. The CEO has no manager.</p><p>You need to calculate each employee's depth from the CEO.</p>",
    task: "Return <code>employee_name</code>, <code>manager_name</code>, and <code>hierarchy_level</code>. The CEO must be level 0, direct reports level 1, and so on. Sort by hierarchy level, then employee name. Show the CEO's manager_name as NULL.",
    hint: "A recursive CTE needs an anchor query for the CEO and a recursive query that joins employees to the previous level using manager_id.",
    setup: `
      CREATE TABLE employees (employee_id INTEGER, employee_name TEXT, manager_id INTEGER);
      INSERT INTO employees VALUES
      (1,'Morgan',NULL),(2,'Taylor',1),(3,'Jordan',1),
      (4,'Casey',2),(5,'Riley',2),(6,'Avery',3),(7,'Quinn',4);
    `,
    tables: [{name:"employees",columns:[["employee_id","INTEGER"],["employee_name","TEXT"],["manager_id","INTEGER"]]}],
    expected: {columns:["employee_name","manager_name","hierarchy_level"], rows:[
      ["Morgan",null,0],["Jordan","Morgan",1],["Taylor","Morgan",1],
      ["Avery","Jordan",2],["Casey","Taylor",2],["Riley","Taylor",2],["Quinn","Casey",3]
    ], ordered:true},
    solution: "WITH RECURSIVE org AS (\n  SELECT employee_id, employee_name, manager_id, 0 AS hierarchy_level\n  FROM employees\n  WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.employee_id, e.employee_name, e.manager_id,\n         org.hierarchy_level + 1\n  FROM employees e\n  JOIN org ON e.manager_id = org.employee_id\n)\nSELECT org.employee_name, manager.employee_name AS manager_name,\n       org.hierarchy_level\nFROM org\nLEFT JOIN employees manager\n  ON manager.employee_id = org.manager_id\nORDER BY org.hierarchy_level, org.employee_name;",
    explanation: "The anchor query starts at the CEO. The recursive member finds employees reporting to the current level and increases the depth by one. The final LEFT JOIN retrieves each person's manager name; the CEO has no matching manager, so the result is NULL."
  },
  {
    id: "m2-executive-report", number: "10", level: "Master", xp: 400,
    title: "Executive Performance Report", subtitle: "Build a month-over-month revenue report.",
    topics: ["CTE", "LAG", "CASE", "Analytics"], estimated: "30 min",
    prompt: "<p>The executive team needs a monthly revenue report with the previous month's revenue and the percentage change from the previous month.</p><p>The first month has no previous month, so its growth percentage should be NULL.</p>",
    task: "Return <code>month</code>, <code>revenue</code>, <code>previous_revenue</code>, and <code>growth_pct</code>. Calculate percentage growth as (current revenue − previous revenue) / previous revenue × 100. Round growth to 2 decimal places and sort chronologically.",
    hint: "Aggregate revenue by month first. Use LAG to bring in the previous month's total, then calculate the percentage in an outer SELECT. Use CASE to handle the first month.",
    setup: `
      CREATE TABLE transactions (transaction_id INTEGER, transaction_date TEXT, revenue REAL);
      INSERT INTO transactions VALUES
      (1,'2025-01-04',1000),(2,'2025-01-19',500),
      (3,'2025-02-03',1800),(4,'2025-02-22',700),
      (5,'2025-03-08',2000),(6,'2025-03-25',1000),
      (7,'2025-04-02',1500),(8,'2025-04-18',1500);
    `,
    tables: [{name:"transactions",columns:[["transaction_id","INTEGER"],["transaction_date","TEXT"],["revenue","REAL"]]}],
    expected: {columns:["month","revenue","previous_revenue","growth_pct"], rows:[
      ["2025-01",1500,null,null],["2025-02",2500,1500,66.67],
      ["2025-03",3000,2500,20],["2025-04",3000,3000,0]
    ], ordered:true},
    solution: "WITH monthly_revenue AS (\n  SELECT strftime('%Y-%m', transaction_date) AS month,\n         SUM(revenue) AS revenue\n  FROM transactions\n  GROUP BY strftime('%Y-%m', transaction_date)\n), with_previous AS (\n  SELECT month, revenue,\n         LAG(revenue) OVER (ORDER BY month) AS previous_revenue\n  FROM monthly_revenue\n)\nSELECT month, revenue, previous_revenue,\n       CASE WHEN previous_revenue IS NULL THEN NULL\n            ELSE ROUND((revenue - previous_revenue) * 100.0 / previous_revenue, 2)\n       END AS growth_pct\nFROM with_previous\nORDER BY month;",
    explanation: "The first CTE creates monthly totals. LAG retrieves the previous row's revenue in chronological order. CASE prevents division by NULL for the first month, and ROUND keeps the growth percentage to two decimal places."
  }
];
