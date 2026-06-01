import React, { useState } from 'react';
import { X, Search, BookOpen, Compass, BarChart2, Cpu, Code } from 'lucide-react';
import { MathContent } from './MathContent';

interface FormulaSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FormulaItem {
  name: string;
  latex: string;
  description: string;
}

interface FormulaGroup {
  category: string;
  icon: React.ReactNode;
  items: FormulaItem[];
}

export const FormulaSheet: React.FC<FormulaSheetProps> = ({ isOpen, onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const formulaGroups: FormulaGroup[] = [
    {
      category: 'Linear Algebra',
      icon: <Compass size={16} className="text-brandPrimary" />,
      items: [
        {
          name: 'Eigenvalue Sum & Product',
          latex: '$$\\sum_{i=1}^n \\lambda_i = \\text{tr}(A), \\quad \\prod_{i=1}^n \\lambda_i = \\text{det}(A)$$',
          description: 'The sum of eigenvalues equals the matrix trace (sum of diagonal entries). The product of eigenvalues equals the determinant.'
        },
        {
          name: 'Spectral Mapping Theorem',
          latex: '$$A v = \\lambda v \\implies f(A) v = f(\\lambda) v$$',
          description: 'If $\\lambda$ is an eigenvalue of $A$, then $f(\\lambda)$ is an eigenvalue of the matrix polynomial $f(A)$.'
        },
        {
          name: 'Rank-Nullity Theorem',
          latex: '$$\\text{dim}(\\text{Domain}) = \\text{rank}(T) + \\text{nullity}(T)$$',
          description: 'For any linear map $T$, the dimension of the domain is equal to the rank (dimension of range) plus the nullity (dimension of kernel).'
        },
        {
          name: 'Singular Value Decomposition (SVD)',
          latex: '$$A = U \\Sigma V^T, \\quad \\sigma_i = \\sqrt{\\lambda_i(A^T A)}$$',
          description: 'Factorization of a real matrix $A$ where columns of $U, V$ are orthogonal eigenvectors of $AA^T$ and $A^TA$ respectively, and singular values $\\sigma_i$ are the roots of eigenvalues of $A^TA$.'
        },
        {
          name: 'Real Symmetric Matrix Properties',
          latex: '$$A = A^T \\implies \\lambda_i \\in \\mathbb{R}, \\quad v_i \\cdot v_j = 0 \\ \\ (i \\neq j)$$',
          description: 'Real symmetric matrices always have real eigenvalues, and eigenvectors corresponding to distinct eigenvalues are orthogonal.'
        }
      ]
    },
    {
      category: 'Calculus & Optimization',
      icon: <BarChart2 size={16} className="text-brandAccent" />,
      items: [
        {
          name: 'Gradient Descent Update',
          latex: '$$x_{t+1} = x_t - \\alpha \\nabla f(x_t)$$',
          description: 'Standard gradient descent step where $\\alpha > 0$ is the learning rate and $\\nabla f(x_t)$ is the gradient vector.'
        },
        {
          name: 'Lipschitz Continuous Gradient Bound',
          latex: '$$\\|\\nabla f(x) - \\nabla f(y)\\| \\leq L \\|x - y\\| \\implies \\alpha < \\frac{2}{L}$$',
          description: 'If the gradient of $f$ is $L$-Lipschitz, gradient descent is guaranteed to converge to a stationary point if the learning rate is less than $2/L$.'
        },
        {
          name: 'Convexity (Hessian Criterion)',
          latex: '$$\\nabla^2 f(x) \\succeq 0 \\ \\ \\forall x \\in \\text{dom}(f)$$',
          description: 'A twice-differentiable function is convex if and only if its Hessian matrix is positive semi-definite (all eigenvalues $\\geq 0$) across its domain.'
        },
        {
          name: 'Momentum Descent Update',
          latex: '$$v_{t+1} = \\beta v_t + \\alpha \\nabla f(x_t), \\quad x_{t+1} = x_t - v_{t+1}$$',
          description: 'Gradient descent with momentum, where $\\beta \\in [0, 1)$ is the momentum coefficient, accelerating search along dimensions of consistent gradient.'
        }
      ]
    },
    {
      category: 'Probability & Statistics',
      icon: <Cpu size={16} className="text-brandGreen" />,
      items: [
        {
          name: "Bayes' Theorem",
          latex: '$$P(A | B) = \\frac{P(B | A) P(A)}{P(B)} = \\frac{P(B | A) P(A)}{P(B|A)P(A) + P(B|A^c)P(A^c)}$$',
          description: 'Computes the posterior probability of event $A$ given evidence $B$, using likelihood $P(B|A)$, prior $P(A)$, and total evidence $P(B)$.'
        },
        {
          name: 'Conditional Independence',
          latex: '$$P(X, Y | Z) = P(X | Z) P(Y | Z) \\iff P(X | Y, Z) = P(X | Z)$$',
          description: 'Variables $X$ and $Y$ are conditionally independent given $Z$ if their joint probability given $Z$ factorizes into the product of their individual probabilities given $Z$.'
        },
        {
          name: 'MAP vs MLE Parameter Estimation',
          latex: '$$\\theta_{MLE} = \\arg\\max_{\\theta} P(D | \\theta), \\quad \\theta_{MAP} = \\arg\\max_{\\theta} P(D | \\theta)P(\\theta)$$',
          description: 'Maximum Likelihood Estimation (MLE) maximizes the likelihood function. Maximum A Posteriori (MAP) incorporates a prior probability over the parameters.'
        }
      ]
    },
    {
      category: 'Machine Learning',
      icon: <BookOpen size={16} className="text-yellow-500" />,
      items: [
        {
          name: 'Entropy & Gini Impurity',
          latex: '$$H(S) = -\\sum p_i \\log_2 p_i, \\quad Gini(S) = 1 - \\sum p_i^2$$',
          description: 'Measures of node impurity in decision trees. Entropy ranges from 0 to 1, while Gini ranges from 0 to 0.5 (for binary classification).'
        },
        {
          name: 'Information Gain',
          latex: '$$IG(S, A) = H(S) - \\sum_{v \\in Values(A)} \\frac{|S_v|}{|S|} H(S_v)$$',
          description: 'The expected reduction in entropy caused by partitioning the dataset $S$ according to attribute $A$.'
        },
        {
          name: 'SVM Geometric Margin',
          latex: '$$\\text{Margin} = \\frac{2}{\\|w\\|}$$',
          description: 'The distance between the support vector boundaries of the positive and negative classes in a linear classifier.'
        },
        {
          name: 'RBF Kernel Function',
          latex: '$$K(x, y) = \\exp\\left(-\\gamma \\|x - y\\|^2\\right), \\quad \\gamma = \\frac{1}{2\\sigma^2}$$',
          description: 'Radial Basis Function kernel. Maps inputs into an infinite-dimensional Hilbert space, enabling non-linear separating margins.'
        }
      ]
    },
    {
      category: 'Search & Programming',
      icon: <Code size={16} className="text-purple-500" />,
      items: [
        {
          name: 'A* Search Heuristics',
          latex: '$$f(n) = g(n) + h(n), \\quad h(n) \\leq h^*(n) \\ \\ (\\text{Admissible})$$',
          description: 'A* evaluates nodes by combining cost-to-reach $g(n)$ and cost-to-goal estimate $h(n)$. Admissibility guarantees optimal solutions.'
        },
        {
          name: 'Heuristic Consistency (Monotonicity)',
          latex: '$$h(n) \\leq c(n, a, n\\prime) + h(n\\prime), \\quad h(goal) = 0$$',
          description: 'A heuristic is consistent (monotonic) if its value is smaller than step cost plus sibling heuristic. Guarantees A* is optimal without reopening closed nodes.'
        }
      ]
    }
  ];

  // Filter formulas
  const filteredGroups = formulaGroups.map(group => {
    const items = group.items.filter(item => 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
    return { ...group, items };
  }).filter(group => group.items.length > 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-40 w-full max-w-md bg-darkBg/90 border-l border-borderDark/80 shadow-2xl backdrop-blur-xl flex flex-col animate-slide-in">
      {/* Header */}
      <div className="p-6 border-b border-borderDark/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="text-brandPrimary" size={20} />
          <h2 className="text-lg font-black text-gray-200 tracking-wide">GATE DA FORMULA SHEET</h2>
        </div>
        <button 
          onClick={onClose}
          className="text-gray-500 hover:text-gray-300 p-1.5 hover:bg-darkBg/40 border border-transparent hover:border-borderDark/50 rounded-xl transition-all"
        >
          <X size={18} />
        </button>
      </div>

      {/* Search Input */}
      <div className="p-4 border-b border-borderDark/30">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
          <input
            type="text"
            placeholder="Search formulas (e.g. SVD, Gini)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-darkBg/30 border border-borderDark/60 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-brandPrimary transition-all placeholder:text-gray-600"
          />
        </div>
      </div>

      {/* Formulas List */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {filteredGroups.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            No formulas match "{searchQuery}"
          </div>
        ) : (
          filteredGroups.map(group => (
            <div key={group.category} className="space-y-3">
              {/* Category Title */}
              <div className="flex items-center gap-2 pb-1 border-b border-borderDark/20">
                {group.icon}
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">{group.category}</h3>
              </div>

              {/* Items */}
              <div className="space-y-4">
                {group.items.map(item => (
                  <div 
                    key={item.name} 
                    className="p-4 rounded-2xl bg-darkBg/40 border border-borderDark/40 hover:border-borderDark/80 transition-all duration-300 group"
                  >
                    <h4 className="text-xs font-bold text-gray-200 group-hover:text-brandPrimary transition-colors duration-200">
                      {item.name}
                    </h4>
                    
                    {/* Math Content */}
                    <div className="overflow-x-auto my-2.5">
                      <MathContent content={item.latex} />
                    </div>

                    <p className="text-[11px] leading-relaxed text-gray-400">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-borderDark/40 text-center text-[10px] text-gray-600 bg-darkBg/20 font-medium">
        Press <kbd className="px-1.5 py-0.5 rounded bg-darkBg border border-borderDark/60 text-gray-400 mx-0.5 font-bold">F</kbd> key anytime to open/close this panel.
      </div>
    </div>
  );
};
