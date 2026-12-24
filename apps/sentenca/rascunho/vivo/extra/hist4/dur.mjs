// \0rolldown/runtime.js
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
// src/scene/chalkdraw.ts
const rnd = (seed) => {
	let s = seed >>> 0 || 1;
	return () => {
		s ^= s << 13;
		s ^= s >>> 17;
		s ^= s << 5;
		return (s >>> 0) / 4294967295;
	};
};
const glyphV = (cx, cy, g, cells) => {
	const hf = g * 1.65;
	return {
		s: [{ p: [[cx - hf, cy - hf], [cx - hf, cy + hf]] }, { p: [[cx + hf, cy - hf], [cx + hf, cy + hf]] }],
		dots: cells.map((i) => [
			cx + (i % 3 - 1) * g,
			cy + (Math.floor(i / 3) - 1) * g,
			1.1
		])
	};
};
const tongue = (cx, base, h, w) => ({
	p: [
		[cx - w / 2, base],
		[cx - w * .46, base - h * .4],
		[cx - w * .16, base - h * .75],
		[cx + w * .06, base - h],
		[cx + w * .14, base - h * .72],
		[cx + w * .46, base - h * .38],
		[cx + w / 2, base]
	],
	c: true
});
const brazier = (cx, top, w, flame) => {
	const h = w * .3;
	return [
		{ p: [[cx - w / 2 - 1.5, top], [cx + w / 2 + 1.5, top]] },
		{
			p: [
				[cx - w / 2, top],
				[cx - w * .42, top + h * .6],
				[cx - w * .28, top + h],
				[cx + w * .28, top + h],
				[cx + w * .42, top + h * .6],
				[cx + w / 2, top]
			],
			c: true
		},
		{ p: [[cx - w * .08, top + h], [cx - w * .08, top + h * 1.9]] },
		{ p: [[cx + w * .08, top + h], [cx + w * .08, top + h * 1.9]] },
		{ p: [[cx - w * .3, top + h * 2], [cx + w * .3, top + h * 2]] },
		...flame > 0 ? [
			tongue(cx - w * .2, top - 1, flame * .6, w * .26),
			tongue(cx + w * .02, top - 1, flame, w * .3),
			tongue(cx + w * .23, top - 1, flame * .7, w * .24)
		] : []
	];
};
[...brazier(50, 42, 40, 30)], (() => {
	const gr = glyphV(26, 64, 4, [
		0,
		2,
		6,
		8
	]);
	const pe = glyphV(79, 64, 4, [4]);
	return {
		s: [
			...brazier(26, 25, 32, 22),
			...brazier(79, 41, 11, 8),
			...gr.s,
			...pe.s
		],
		dots: [...gr.dots, ...pe.dots]
	};
})();
// node_modules/react/cjs/react.production.js
/**
* @license React
* react.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
	var REACT_PORTAL_TYPE = Symbol.for("react.portal");
	var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
	var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
	var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
	var REACT_CONSUMER_TYPE = Symbol.for("react.consumer");
	var REACT_CONTEXT_TYPE = Symbol.for("react.context");
	var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
	var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
	var REACT_MEMO_TYPE = Symbol.for("react.memo");
	var REACT_LAZY_TYPE = Symbol.for("react.lazy");
	var REACT_ACTIVITY_TYPE = Symbol.for("react.activity");
	var REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition");
	var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
	function getIteratorFn(maybeIterable) {
		if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
		maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
		return "function" === typeof maybeIterable ? maybeIterable : null;
	}
	var ReactNoopUpdateQueue = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	};
	var assign = Object.assign;
	var emptyObject = {};
	function Component(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	Component.prototype.isReactComponent = {};
	Component.prototype.setState = function(partialState, callback) {
		if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, partialState, callback, "setState");
	};
	Component.prototype.forceUpdate = function(callback) {
		this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
	};
	function ComponentDummy() {}
	ComponentDummy.prototype = Component.prototype;
	function PureComponent(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
	pureComponentPrototype.constructor = PureComponent;
	assign(pureComponentPrototype, Component.prototype);
	pureComponentPrototype.isPureReactComponent = !0;
	var isArrayImpl = Array.isArray;
	function noop() {}
	var ReactSharedInternals = {
		H: null,
		A: null,
		T: null,
		S: null
	};
	var hasOwnProperty = Object.prototype.hasOwnProperty;
	function ReactElement(type, key, props) {
		var refProp = props.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== refProp ? refProp : null,
			props
		};
	}
	function cloneAndReplaceKey(oldElement, newKey) {
		return ReactElement(oldElement.type, newKey, oldElement.props);
	}
	function isValidElement(object) {
		return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
	}
	function escape(key) {
		var escaperLookup = {
			"=": "=0",
			":": "=2"
		};
		return "$" + key.replace(/[=:]/g, function(match) {
			return escaperLookup[match];
		});
	}
	var userProvidedKeyEscapeRegex = /\/+/g;
	function getElementKey(element, index) {
		return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index.toString(36);
	}
	function resolveThenable(thenable) {
		switch (thenable.status) {
			case "fulfilled": return thenable.value;
			case "rejected": throw thenable.reason;
			default: switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(function(fulfilledValue) {
				"pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
			}, function(error) {
				"pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			})), thenable.status) {
				case "fulfilled": return thenable.value;
				case "rejected": throw thenable.reason;
			}
		}
		throw thenable;
	}
	function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
		var type = typeof children;
		if ("undefined" === type || "boolean" === type) children = null;
		var invokeCallback = !1;
		if (null === children) invokeCallback = !0;
		else switch (type) {
			case "bigint":
			case "string":
			case "number":
				invokeCallback = !0;
				break;
			case "object": switch (children.$$typeof) {
				case REACT_ELEMENT_TYPE:
				case REACT_PORTAL_TYPE:
					invokeCallback = !0;
					break;
				case REACT_LAZY_TYPE: return invokeCallback = children._init, mapIntoArray(invokeCallback(children._payload), array, escapedPrefix, nameSoFar, callback);
			}
		}
		if (invokeCallback) return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
			return c;
		})) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(callback, escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(userProvidedKeyEscapeRegex, "$&/") + "/") + invokeCallback)), array.push(callback)), 1;
		invokeCallback = 0;
		var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
		if (isArrayImpl(children)) for (var i = 0; i < children.length; i++) nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if (i = getIteratorFn(children), "function" === typeof i) for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done;) nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if ("object" === type) {
			if ("function" === typeof children.then) return mapIntoArray(resolveThenable(children), array, escapedPrefix, nameSoFar, callback);
			array = String(children);
			throw Error("Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead.");
		}
		return invokeCallback;
	}
	function mapChildren(children, func, context) {
		if (null == children) return children;
		var result = [], count = 0;
		mapIntoArray(children, result, "", "", function(child) {
			return func.call(context, child, count++);
		});
		return result;
	}
	function lazyInitializer(payload) {
		if (-1 === payload._status) {
			var ctor = payload._result, thenable = ctor();
			thenable.then(function(moduleObject) {
				if (0 === payload._status || -1 === payload._status) payload._status = 1, payload._result = moduleObject, void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
			}, function(error) {
				if (0 === payload._status || -1 === payload._status) payload._status = 2, payload._result = error, void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			});
			-1 === payload._status && (payload._status = 0, payload._result = thenable);
		}
		if (1 === payload._status) return payload._result.default;
		throw payload._result;
	}
	var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
		if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
			var event = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
				error
			});
			if (!window.dispatchEvent(event)) return;
		} else if ("object" === typeof process && "function" === typeof process.emit) {
			process.emit("uncaughtException", error);
			return;
		}
		console.error(error);
	};
	function startTransition(scope) {
		var prevTransition = ReactSharedInternals.T, currentTransition = {};
		currentTransition.types = null !== prevTransition ? prevTransition.types : null;
		ReactSharedInternals.T = currentTransition;
		try {
			var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
			null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
			"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
		} catch (error) {
			reportGlobalError(error);
		} finally {
			null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
		}
	}
	function addTransitionType(type) {
		var transition = ReactSharedInternals.T;
		if (null !== transition) {
			var transitionTypes = transition.types;
			null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
		} else startTransition(addTransitionType.bind(null, type));
	}
	var Children = {
		map: mapChildren,
		forEach: function(children, forEachFunc, forEachContext) {
			mapChildren(children, function() {
				forEachFunc.apply(this, arguments);
			}, forEachContext);
		},
		count: function(children) {
			var n = 0;
			mapChildren(children, function() {
				n++;
			});
			return n;
		},
		toArray: function(children) {
			return mapChildren(children, function(child) {
				return child;
			}) || [];
		},
		only: function(children) {
			if (!isValidElement(children)) throw Error("React.Children.only expected to receive a single React element child.");
			return children;
		}
	};
	exports.Activity = REACT_ACTIVITY_TYPE;
	exports.Children = Children;
	exports.Component = Component;
	exports.Fragment = REACT_FRAGMENT_TYPE;
	exports.Profiler = REACT_PROFILER_TYPE;
	exports.PureComponent = PureComponent;
	exports.StrictMode = REACT_STRICT_MODE_TYPE;
	exports.Suspense = REACT_SUSPENSE_TYPE;
	exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
	exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
	exports.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(size) {
			return ReactSharedInternals.H.useMemoCache(size);
		}
	};
	exports.addTransitionType = addTransitionType;
	exports.cache = function(fn) {
		return function() {
			return fn.apply(null, arguments);
		};
	};
	exports.cacheSignal = function() {
		return null;
	};
	exports.cloneElement = function(element, config, children) {
		if (null === element || void 0 === element) throw Error("The argument must be a React element, but you passed " + element + ".");
		var props = assign({}, element.props), key = element.key;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
		var propName = arguments.length - 2;
		if (1 === propName) props.children = children;
		else if (1 < propName) {
			for (var childArray = Array(propName), i = 0; i < propName; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		return ReactElement(element.type, key, props);
	};
	exports.createContext = function(defaultValue) {
		defaultValue = {
			$$typeof: REACT_CONTEXT_TYPE,
			_currentValue: defaultValue,
			_currentValue2: defaultValue,
			_threadCount: 0,
			Provider: null,
			Consumer: null
		};
		defaultValue.Provider = defaultValue;
		defaultValue.Consumer = {
			$$typeof: REACT_CONSUMER_TYPE,
			_context: defaultValue
		};
		return defaultValue;
	};
	exports.createElement = function(type, config, children) {
		var propName, props = {}, key = null;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
		var childrenLength = arguments.length - 2;
		if (1 === childrenLength) props.children = children;
		else if (1 < childrenLength) {
			for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		if (type && type.defaultProps) for (propName in childrenLength = type.defaultProps, childrenLength) void 0 === props[propName] && (props[propName] = childrenLength[propName]);
		return ReactElement(type, key, props);
	};
	exports.createRef = function() {
		return { current: null };
	};
	exports.forwardRef = function(render) {
		return {
			$$typeof: REACT_FORWARD_REF_TYPE,
			render
		};
	};
	exports.isValidElement = isValidElement;
	exports.lazy = function(ctor) {
		return {
			$$typeof: REACT_LAZY_TYPE,
			_payload: {
				_status: -1,
				_result: ctor
			},
			_init: lazyInitializer
		};
	};
	exports.memo = function(type, compare) {
		return {
			$$typeof: REACT_MEMO_TYPE,
			type,
			compare: void 0 === compare ? null : compare
		};
	};
	exports.startTransition = startTransition;
	exports.unstable_useCacheRefresh = function() {
		return ReactSharedInternals.H.useCacheRefresh();
	};
	exports.use = function(usable) {
		return ReactSharedInternals.H.use(usable);
	};
	exports.useActionState = function(action, initialState, permalink) {
		return ReactSharedInternals.H.useActionState(action, initialState, permalink);
	};
	exports.useCallback = function(callback, deps) {
		return ReactSharedInternals.H.useCallback(callback, deps);
	};
	exports.useContext = function(Context) {
		return ReactSharedInternals.H.useContext(Context);
	};
	exports.useDebugValue = function() {};
	exports.useDeferredValue = function(value, initialValue) {
		return ReactSharedInternals.H.useDeferredValue(value, initialValue);
	};
	exports.useEffect = function(create, deps) {
		return ReactSharedInternals.H.useEffect(create, deps);
	};
	exports.useEffectEvent = function(callback) {
		return ReactSharedInternals.H.useEffectEvent(callback);
	};
	exports.useId = function() {
		return ReactSharedInternals.H.useId();
	};
	exports.useImperativeHandle = function(ref, create, deps) {
		return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
	};
	exports.useInsertionEffect = function(create, deps) {
		return ReactSharedInternals.H.useInsertionEffect(create, deps);
	};
	exports.useLayoutEffect = function(create, deps) {
		return ReactSharedInternals.H.useLayoutEffect(create, deps);
	};
	exports.useMemo = function(create, deps) {
		return ReactSharedInternals.H.useMemo(create, deps);
	};
	exports.useOptimistic = function(passthrough, reducer) {
		return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
	};
	exports.useReducer = function(reducer, initialArg, init) {
		return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
	};
	exports.useRef = function(initialValue) {
		return ReactSharedInternals.H.useRef(initialValue);
	};
	exports.useState = function(initialState) {
		return ReactSharedInternals.H.useState(initialState);
	};
	exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
		return ReactSharedInternals.H.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
	};
	exports.useTransition = function() {
		return ReactSharedInternals.H.useTransition();
	};
	exports.version = "19.3.1";
}));
// node_modules/react/cjs/react.development.js
/**
* @license React
* react.development.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_development = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	"production" !== process.env.NODE_ENV && (function() {
		function defineDeprecationWarning(methodName, info) {
			Object.defineProperty(Component.prototype, methodName, { get: function() {
				console.warn("%s(...) is deprecated in plain JavaScript React classes. %s", info[0], info[1]);
			} });
		}
		function getIteratorFn(maybeIterable) {
			if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
			maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
			return "function" === typeof maybeIterable ? maybeIterable : null;
		}
		function warnNoop(publicInstance, callerName) {
			publicInstance = (publicInstance = publicInstance.constructor) && (publicInstance.displayName || publicInstance.name) || "ReactClass";
			var warningKey = publicInstance + "." + callerName;
			didWarnStateUpdateForUnmountedComponent[warningKey] || (console.error("Can't call %s on a component that is not yet mounted. This is a no-op, but it might indicate a bug in your application. Instead, assign to `this.state` directly or define a `state = {};` class property with the desired state in the %s component.", callerName, publicInstance), didWarnStateUpdateForUnmountedComponent[warningKey] = !0);
		}
		function Component(props, context, updater) {
			this.props = props;
			this.context = context;
			this.refs = emptyObject;
			this.updater = updater || ReactNoopUpdateQueue;
		}
		function ComponentDummy() {}
		function PureComponent(props, context, updater) {
			this.props = props;
			this.context = context;
			this.refs = emptyObject;
			this.updater = updater || ReactNoopUpdateQueue;
		}
		function noop() {}
		function testStringCoercion(value) {
			return "" + value;
		}
		function checkKeyStringCoercion(value) {
			try {
				testStringCoercion(value);
				var JSCompiler_inline_result = !1;
			} catch (e) {
				JSCompiler_inline_result = !0;
			}
			if (JSCompiler_inline_result) {
				JSCompiler_inline_result = console;
				var JSCompiler_temp_const = JSCompiler_inline_result.error;
				var JSCompiler_inline_result$jscomp$0 = "function" === typeof Symbol && Symbol.toStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
				JSCompiler_temp_const.call(JSCompiler_inline_result, "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.", JSCompiler_inline_result$jscomp$0);
				return testStringCoercion(value);
			}
		}
		function getComponentNameFromType(type) {
			if (null == type) return null;
			if ("function" === typeof type) return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
			if ("string" === typeof type) return type;
			switch (type) {
				case REACT_FRAGMENT_TYPE: return "Fragment";
				case REACT_PROFILER_TYPE: return "Profiler";
				case REACT_STRICT_MODE_TYPE: return "StrictMode";
				case REACT_SUSPENSE_TYPE: return "Suspense";
				case REACT_SUSPENSE_LIST_TYPE: return "SuspenseList";
				case REACT_ACTIVITY_TYPE: return "Activity";
				case REACT_VIEW_TRANSITION_TYPE: return "ViewTransition";
			}
			if ("object" === typeof type) switch ("number" === typeof type.tag && console.error("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."), type.$$typeof) {
				case REACT_PORTAL_TYPE: return "Portal";
				case REACT_CONTEXT_TYPE: return type.displayName || "Context";
				case REACT_CONSUMER_TYPE: return (type._context.displayName || "Context") + ".Consumer";
				case REACT_FORWARD_REF_TYPE:
					var innerType = type.render;
					type = type.displayName;
					type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
					return type;
				case REACT_MEMO_TYPE: return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
				case REACT_LAZY_TYPE:
					innerType = type._payload;
					type = type._init;
					try {
						return getComponentNameFromType(type(innerType));
					} catch (x) {}
			}
			return null;
		}
		function getTaskName(type) {
			if (type === REACT_FRAGMENT_TYPE) return "<>";
			if ("object" === typeof type && null !== type && type.$$typeof === REACT_LAZY_TYPE) return "<...>";
			try {
				var name = getComponentNameFromType(type);
				return name ? "<" + name + ">" : "<...>";
			} catch (x) {
				return "<...>";
			}
		}
		function getOwner() {
			var dispatcher = ReactSharedInternals.A;
			return null === dispatcher ? null : dispatcher.getOwner();
		}
		function UnknownOwner() {
			return Error("react-stack-top-frame");
		}
		function hasValidKey(config) {
			if (hasOwnProperty.call(config, "key")) {
				var getter = Object.getOwnPropertyDescriptor(config, "key").get;
				if (getter && getter.isReactWarning) return !1;
			}
			return void 0 !== config.key;
		}
		function defineKeyPropWarningGetter(props, displayName) {
			function warnAboutAccessingKey() {
				specialPropKeyWarningShown || (specialPropKeyWarningShown = !0, console.error("%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)", displayName));
			}
			warnAboutAccessingKey.isReactWarning = !0;
			Object.defineProperty(props, "key", {
				get: warnAboutAccessingKey,
				configurable: !0
			});
		}
		function elementRefGetterWithDeprecationWarning() {
			var componentName = getComponentNameFromType(this.type);
			didWarnAboutElementRef[componentName] || (didWarnAboutElementRef[componentName] = !0, console.error("Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release."));
			componentName = this.props.ref;
			return void 0 !== componentName ? componentName : null;
		}
		function ReactElement(type, key, props, owner, debugStack, debugTask) {
			var refProp = props.ref;
			type = {
				$$typeof: REACT_ELEMENT_TYPE,
				type,
				key,
				props,
				_owner: owner
			};
			null !== (void 0 !== refProp ? refProp : null) ? Object.defineProperty(type, "ref", {
				enumerable: !1,
				get: elementRefGetterWithDeprecationWarning
			}) : Object.defineProperty(type, "ref", {
				enumerable: !1,
				value: null
			});
			type._store = {};
			Object.defineProperty(type._store, "validated", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: 0
			});
			Object.defineProperty(type, "_debugInfo", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: null
			});
			Object.defineProperty(type, "_debugStack", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: debugStack
			});
			Object.defineProperty(type, "_debugTask", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: debugTask
			});
			Object.freeze && (Object.freeze(type.props), Object.freeze(type));
			return type;
		}
		function cloneAndReplaceKey(oldElement, newKey) {
			newKey = ReactElement(oldElement.type, newKey, oldElement.props, oldElement._owner, oldElement._debugStack, oldElement._debugTask);
			oldElement._store && (newKey._store.validated = oldElement._store.validated);
			return newKey;
		}
		function validateChildKeys(node) {
			isValidElement(node) ? node._store && (node._store.validated = 1) : "object" === typeof node && null !== node && node.$$typeof === REACT_LAZY_TYPE && ("fulfilled" === node._payload.status ? isValidElement(node._payload.value) && node._payload.value._store && (node._payload.value._store.validated = 1) : node._store && (node._store.validated = 1));
		}
		function isValidElement(object) {
			return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
		}
		function escape(key) {
			var escaperLookup = {
				"=": "=0",
				":": "=2"
			};
			return "$" + key.replace(/[=:]/g, function(match) {
				return escaperLookup[match];
			});
		}
		function getElementKey(element, index) {
			return "object" === typeof element && null !== element && null != element.key ? (checkKeyStringCoercion(element.key), escape("" + element.key)) : index.toString(36);
		}
		function resolveThenable(thenable) {
			switch (thenable.status) {
				case "fulfilled": return thenable.value;
				case "rejected": throw thenable.reason;
				default: switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(function(fulfilledValue) {
					"pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
				}, function(error) {
					"pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
				})), thenable.status) {
					case "fulfilled": return thenable.value;
					case "rejected": throw thenable.reason;
				}
			}
			throw thenable;
		}
		function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
			var type = typeof children;
			if ("undefined" === type || "boolean" === type) children = null;
			var invokeCallback = !1;
			if (null === children) invokeCallback = !0;
			else switch (type) {
				case "bigint":
				case "string":
				case "number":
					invokeCallback = !0;
					break;
				case "object": switch (children.$$typeof) {
					case REACT_ELEMENT_TYPE:
					case REACT_PORTAL_TYPE:
						invokeCallback = !0;
						break;
					case REACT_LAZY_TYPE: return invokeCallback = children._init, mapIntoArray(invokeCallback(children._payload), array, escapedPrefix, nameSoFar, callback);
				}
			}
			if (invokeCallback) {
				invokeCallback = children;
				callback = callback(invokeCallback);
				var childKey = "" === nameSoFar ? "." + getElementKey(invokeCallback, 0) : nameSoFar;
				isArrayImpl(callback) ? (escapedPrefix = "", null != childKey && (escapedPrefix = childKey.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
					return c;
				})) : null != callback && (isValidElement(callback) && (null != callback.key && (invokeCallback && invokeCallback.key === callback.key || checkKeyStringCoercion(callback.key)), escapedPrefix = cloneAndReplaceKey(callback, escapedPrefix + (null == callback.key || invokeCallback && invokeCallback.key === callback.key ? "" : ("" + callback.key).replace(userProvidedKeyEscapeRegex, "$&/") + "/") + childKey), "" !== nameSoFar && null != invokeCallback && isValidElement(invokeCallback) && null == invokeCallback.key && invokeCallback._store && !invokeCallback._store.validated && (escapedPrefix._store.validated = 2), callback = escapedPrefix), array.push(callback));
				return 1;
			}
			invokeCallback = 0;
			childKey = "" === nameSoFar ? "." : nameSoFar + ":";
			if (isArrayImpl(children)) for (var i = 0; i < children.length; i++) nameSoFar = children[i], type = childKey + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
			else if (i = getIteratorFn(children), "function" === typeof i) for (i === children.entries && (didWarnAboutMaps || console.warn("Using Maps as children is not supported. Use an array of keyed ReactElements instead."), didWarnAboutMaps = !0), children = i.call(children), i = 0; !(nameSoFar = children.next()).done;) nameSoFar = nameSoFar.value, type = childKey + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
			else if ("object" === type) {
				if ("function" === typeof children.then) return mapIntoArray(resolveThenable(children), array, escapedPrefix, nameSoFar, callback);
				array = String(children);
				throw Error("Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead.");
			}
			return invokeCallback;
		}
		function mapChildren(children, func, context) {
			if (null == children) return children;
			var result = [], count = 0;
			mapIntoArray(children, result, "", "", function(child) {
				return func.call(context, child, count++);
			});
			return result;
		}
		function lazyInitializer(payload) {
			if (-1 === payload._status) {
				var resolveDebugValue = null, rejectDebugValue = null, ioInfo = payload._ioInfo;
				null != ioInfo && (ioInfo.start = ioInfo.end = performance.now(), ioInfo.value = new Promise(function(resolve, reject) {
					resolveDebugValue = resolve;
					rejectDebugValue = reject;
				}));
				ioInfo = payload._result;
				var thenable = ioInfo();
				thenable.then(function(moduleObject) {
					if (0 === payload._status || -1 === payload._status) {
						payload._status = 1;
						payload._result = moduleObject;
						var _ioInfo = payload._ioInfo;
						if (null != _ioInfo) {
							_ioInfo.end = performance.now();
							var debugValue = null == moduleObject ? void 0 : moduleObject.default;
							resolveDebugValue(debugValue);
							_ioInfo.value.status = "fulfilled";
							_ioInfo.value.value = debugValue;
						}
						void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
					}
				}, function(error) {
					if (0 === payload._status || -1 === payload._status) {
						payload._status = 2;
						payload._result = error;
						var _ioInfo2 = payload._ioInfo;
						null != _ioInfo2 && (_ioInfo2.end = performance.now(), _ioInfo2.value.then(noop, noop), rejectDebugValue(error), _ioInfo2.value.status = "rejected", _ioInfo2.value.reason = error);
						void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
					}
				});
				ioInfo = payload._ioInfo;
				if (null != ioInfo) {
					var displayName = thenable.displayName;
					"string" === typeof displayName && (ioInfo.name = displayName);
				}
				-1 === payload._status && (payload._status = 0, payload._result = thenable);
			}
			if (1 === payload._status) return ioInfo = payload._result, void 0 === ioInfo && console.error("lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))\n\nDid you accidentally put curly braces around the import?", ioInfo), "default" in ioInfo || console.error("lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))", ioInfo), ioInfo.default;
			throw payload._result;
		}
		function resolveDispatcher() {
			var dispatcher = ReactSharedInternals.H;
			null === dispatcher && console.error("Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:\n1. You might have mismatching versions of React and the renderer (such as React DOM)\n2. You might be breaking the Rules of Hooks\n3. You might have more than one copy of React in the same app\nSee https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem.");
			return dispatcher;
		}
		function releaseAsyncTransition() {
			ReactSharedInternals.asyncTransitions--;
		}
		function startTransition(scope) {
			var prevTransition = ReactSharedInternals.T, currentTransition = {};
			currentTransition.types = null !== prevTransition ? prevTransition.types : null;
			currentTransition._updatedFibers = /* @__PURE__ */ new Set();
			ReactSharedInternals.T = currentTransition;
			try {
				var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
				null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
				"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && (ReactSharedInternals.asyncTransitions++, returnValue.then(releaseAsyncTransition, releaseAsyncTransition), returnValue.then(noop, reportGlobalError));
			} catch (error) {
				reportGlobalError(error);
			} finally {
				null === prevTransition && currentTransition._updatedFibers && (scope = currentTransition._updatedFibers.size, currentTransition._updatedFibers.clear(), 10 < scope && console.warn("Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table.")), null !== prevTransition && null !== currentTransition.types && (null !== prevTransition.types && prevTransition.types !== currentTransition.types && console.error("We expected inner Transitions to have transferred the outer types set and that you cannot add to the outer Transition while inside the inner.This is a bug in React."), prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
			}
		}
		function addTransitionType(type) {
			var transition = ReactSharedInternals.T;
			if (null !== transition) {
				var transitionTypes = transition.types;
				null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
			} else 0 === ReactSharedInternals.asyncTransitions && console.error("addTransitionType can only be called inside a `startTransition()` callback. It must be associated with a specific Transition."), startTransition(addTransitionType.bind(null, type));
		}
		function enqueueTask(task) {
			if (null === enqueueTaskImpl) try {
				var requireString = ("require" + Math.random()).slice(0, 7);
				enqueueTaskImpl = (module && module[requireString]).call(module, "timers").setImmediate;
			} catch (_err) {
				enqueueTaskImpl = function(callback) {
					!1 === didWarnAboutMessageChannel && (didWarnAboutMessageChannel = !0, "undefined" === typeof MessageChannel && console.error("This browser does not have a MessageChannel implementation, so enqueuing tasks via await act(async () => ...) will fail. Please file an issue at https://github.com/facebook/react/issues if you encounter this warning."));
					var channel = new MessageChannel();
					channel.port1.onmessage = callback;
					channel.port2.postMessage(void 0);
				};
			}
			return enqueueTaskImpl(task);
		}
		function aggregateErrors(errors) {
			return 1 < errors.length && "function" === typeof AggregateError ? new AggregateError(errors) : errors[0];
		}
		function popActScope(prevActQueue, prevActScopeDepth) {
			prevActScopeDepth !== actScopeDepth - 1 && console.error("You seem to have overlapping act() calls, this is not supported. Be sure to await previous act() calls before making a new one. ");
			actScopeDepth = prevActScopeDepth;
		}
		function recursivelyFlushAsyncActWork(returnValue, resolve, reject) {
			var queue = ReactSharedInternals.actQueue;
			if (null !== queue) if (0 !== queue.length) try {
				flushActQueue(queue);
				enqueueTask(function() {
					return recursivelyFlushAsyncActWork(returnValue, resolve, reject);
				});
				return;
			} catch (error) {
				ReactSharedInternals.thrownErrors.push(error);
			}
			else ReactSharedInternals.actQueue = null;
			0 < ReactSharedInternals.thrownErrors.length ? (queue = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, reject(queue)) : resolve(returnValue);
		}
		function flushActQueue(queue) {
			if (!isFlushing) {
				isFlushing = !0;
				var i = 0;
				try {
					for (; i < queue.length; i++) {
						var callback = queue[i];
						do {
							ReactSharedInternals.didUsePromise = !1;
							var continuation = callback(!1);
							if (null !== continuation) {
								if (ReactSharedInternals.didUsePromise) {
									queue[i] = callback;
									queue.splice(0, i);
									return;
								}
								callback = continuation;
							} else break;
						} while (1);
					}
					queue.length = 0;
				} catch (error) {
					queue.splice(0, i + 1), ReactSharedInternals.thrownErrors.push(error);
				} finally {
					isFlushing = !1;
				}
			}
		}
		"undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());
		var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator, didWarnStateUpdateForUnmountedComponent = {}, ReactNoopUpdateQueue = {
			isMounted: function() {
				return !1;
			},
			enqueueForceUpdate: function(publicInstance) {
				warnNoop(publicInstance, "forceUpdate");
			},
			enqueueReplaceState: function(publicInstance) {
				warnNoop(publicInstance, "replaceState");
			},
			enqueueSetState: function(publicInstance) {
				warnNoop(publicInstance, "setState");
			}
		}, assign = Object.assign, emptyObject = {};
		Object.freeze(emptyObject);
		Component.prototype.isReactComponent = {};
		Component.prototype.setState = function(partialState, callback) {
			if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
			this.updater.enqueueSetState(this, partialState, callback, "setState");
		};
		Component.prototype.forceUpdate = function(callback) {
			this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
		};
		var deprecatedAPIs = {
			isMounted: ["isMounted", "Instead, make sure to clean up subscriptions and pending requests in componentWillUnmount to prevent memory leaks."],
			replaceState: ["replaceState", "Refactor your code to use setState instead (see https://github.com/facebook/react/issues/3236)."]
		};
		for (fnName in deprecatedAPIs) deprecatedAPIs.hasOwnProperty(fnName) && defineDeprecationWarning(fnName, deprecatedAPIs[fnName]);
		ComponentDummy.prototype = Component.prototype;
		deprecatedAPIs = PureComponent.prototype = new ComponentDummy();
		deprecatedAPIs.constructor = PureComponent;
		assign(deprecatedAPIs, Component.prototype);
		deprecatedAPIs.isPureReactComponent = !0;
		var isArrayImpl = Array.isArray, REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference"), ReactSharedInternals = {
			H: null,
			A: null,
			T: null,
			S: null,
			actQueue: null,
			asyncTransitions: 0,
			isBatchingLegacy: !1,
			didScheduleLegacyUpdate: !1,
			didUsePromise: !1,
			thrownErrors: [],
			getCurrentStack: null,
			recentlyCreatedOwnerStacks: 0
		}, hasOwnProperty = Object.prototype.hasOwnProperty, createTask = console.createTask ? console.createTask : function() {
			return null;
		};
		deprecatedAPIs = { react_stack_bottom_frame: function(callStackForError) {
			return callStackForError();
		} };
		var specialPropKeyWarningShown, didWarnAboutOldJSXRuntime;
		var didWarnAboutElementRef = {};
		var unknownOwnerDebugStack = deprecatedAPIs.react_stack_bottom_frame.bind(deprecatedAPIs, UnknownOwner)();
		var unknownOwnerDebugTask = createTask(getTaskName(UnknownOwner));
		var didWarnAboutMaps = !1, userProvidedKeyEscapeRegex = /\/+/g, reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
			if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
				var event = new window.ErrorEvent("error", {
					bubbles: !0,
					cancelable: !0,
					message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
					error
				});
				if (!window.dispatchEvent(event)) return;
			} else if ("object" === typeof process && "function" === typeof process.emit) {
				process.emit("uncaughtException", error);
				return;
			}
			console.error(error);
		}, didWarnAboutMessageChannel = !1, enqueueTaskImpl = null, actScopeDepth = 0, didWarnNoAwaitAct = !1, isFlushing = !1, queueSeveralMicrotasks = "function" === typeof queueMicrotask ? function(callback) {
			queueMicrotask(function() {
				return queueMicrotask(callback);
			});
		} : enqueueTask;
		deprecatedAPIs = Object.freeze({
			__proto__: null,
			c: function(size) {
				return resolveDispatcher().useMemoCache(size);
			}
		});
		var fnName = {
			map: mapChildren,
			forEach: function(children, forEachFunc, forEachContext) {
				mapChildren(children, function() {
					forEachFunc.apply(this, arguments);
				}, forEachContext);
			},
			count: function(children) {
				var n = 0;
				mapChildren(children, function() {
					n++;
				});
				return n;
			},
			toArray: function(children) {
				return mapChildren(children, function(child) {
					return child;
				}) || [];
			},
			only: function(children) {
				if (!isValidElement(children)) throw Error("React.Children.only expected to receive a single React element child.");
				return children;
			}
		};
		exports.Activity = REACT_ACTIVITY_TYPE;
		exports.Children = fnName;
		exports.Component = Component;
		exports.Fragment = REACT_FRAGMENT_TYPE;
		exports.Profiler = REACT_PROFILER_TYPE;
		exports.PureComponent = PureComponent;
		exports.StrictMode = REACT_STRICT_MODE_TYPE;
		exports.Suspense = REACT_SUSPENSE_TYPE;
		exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
		exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
		exports.__COMPILER_RUNTIME = deprecatedAPIs;
		exports.act = function(callback) {
			var prevActQueue = ReactSharedInternals.actQueue, prevActScopeDepth = actScopeDepth;
			actScopeDepth++;
			var queue = ReactSharedInternals.actQueue = null !== prevActQueue ? prevActQueue : [], didAwaitActCall = !1;
			try {
				var result = callback();
			} catch (error) {
				ReactSharedInternals.thrownErrors.push(error);
			}
			if (0 < ReactSharedInternals.thrownErrors.length) throw popActScope(prevActQueue, prevActScopeDepth), callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
			if (null !== result && "object" === typeof result && "function" === typeof result.then) {
				var thenable = result;
				queueSeveralMicrotasks(function() {
					didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = !0, console.error("You called act(async () => ...) without await. This could lead to unexpected testing behaviour, interleaving multiple act calls and mixing their scopes. You should - await act(async () => ...);"));
				});
				return { then: function(resolve, reject) {
					didAwaitActCall = !0;
					thenable.then(function(returnValue) {
						popActScope(prevActQueue, prevActScopeDepth);
						if (0 === prevActScopeDepth) {
							try {
								flushActQueue(queue), enqueueTask(function() {
									return recursivelyFlushAsyncActWork(returnValue, resolve, reject);
								});
							} catch (error$0) {
								ReactSharedInternals.thrownErrors.push(error$0);
							}
							if (0 < ReactSharedInternals.thrownErrors.length) {
								var _thrownError = aggregateErrors(ReactSharedInternals.thrownErrors);
								ReactSharedInternals.thrownErrors.length = 0;
								reject(_thrownError);
							}
						} else resolve(returnValue);
					}, function(error) {
						popActScope(prevActQueue, prevActScopeDepth);
						0 < ReactSharedInternals.thrownErrors.length ? (error = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, reject(error)) : reject(error);
					});
				} };
			}
			var returnValue$jscomp$0 = result;
			popActScope(prevActQueue, prevActScopeDepth);
			0 === prevActScopeDepth && (flushActQueue(queue), 0 !== queue.length && queueSeveralMicrotasks(function() {
				didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = !0, console.error("A component suspended inside an `act` scope, but the `act` call was not awaited. When testing React components that depend on asynchronous data, you must await the result:\n\nawait act(() => ...)"));
			}), ReactSharedInternals.actQueue = null);
			if (0 < ReactSharedInternals.thrownErrors.length) throw callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
			return { then: function(resolve, reject) {
				didAwaitActCall = !0;
				0 === prevActScopeDepth ? (ReactSharedInternals.actQueue = queue, enqueueTask(function() {
					return recursivelyFlushAsyncActWork(returnValue$jscomp$0, resolve, reject);
				})) : resolve(returnValue$jscomp$0);
			} };
		};
		exports.addTransitionType = addTransitionType;
		exports.cache = function(fn) {
			return function() {
				return fn.apply(null, arguments);
			};
		};
		exports.cacheSignal = function() {
			return null;
		};
		exports.captureOwnerStack = function() {
			var getCurrentStack = ReactSharedInternals.getCurrentStack;
			return null === getCurrentStack ? null : getCurrentStack();
		};
		exports.cloneElement = function(element, config, children) {
			if (null === element || void 0 === element) throw Error("The argument must be a React element, but you passed " + element + ".");
			var props = assign({}, element.props), key = element.key, owner = element._owner;
			if (null != config) {
				var JSCompiler_inline_result;
				a: {
					if (hasOwnProperty.call(config, "ref") && (JSCompiler_inline_result = Object.getOwnPropertyDescriptor(config, "ref").get) && JSCompiler_inline_result.isReactWarning) {
						JSCompiler_inline_result = !1;
						break a;
					}
					JSCompiler_inline_result = void 0 !== config.ref;
				}
				JSCompiler_inline_result && (owner = getOwner());
				hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key);
				for (propName in config) !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
			}
			var propName = arguments.length - 2;
			if (1 === propName) props.children = children;
			else if (1 < propName) {
				JSCompiler_inline_result = Array(propName);
				for (var i = 0; i < propName; i++) JSCompiler_inline_result[i] = arguments[i + 2];
				props.children = JSCompiler_inline_result;
			}
			props = ReactElement(element.type, key, props, owner, element._debugStack, element._debugTask);
			for (key = 2; key < arguments.length; key++) validateChildKeys(arguments[key]);
			return props;
		};
		exports.createContext = function(defaultValue) {
			defaultValue = {
				$$typeof: REACT_CONTEXT_TYPE,
				_currentValue: defaultValue,
				_currentValue2: defaultValue,
				_threadCount: 0,
				Provider: null,
				Consumer: null
			};
			defaultValue.Provider = defaultValue;
			defaultValue.Consumer = {
				$$typeof: REACT_CONSUMER_TYPE,
				_context: defaultValue
			};
			defaultValue._currentRenderer = null;
			defaultValue._currentRenderer2 = null;
			return defaultValue;
		};
		exports.createElement = function(type, config, children) {
			for (var i = 2; i < arguments.length; i++) validateChildKeys(arguments[i]);
			var propName;
			i = {};
			var key = null;
			if (null != config) for (propName in didWarnAboutOldJSXRuntime || !("__self" in config) || "key" in config || (didWarnAboutOldJSXRuntime = !0, console.warn("Your app (or one of its dependencies) is using an outdated JSX transform. Update to the modern JSX transform for faster performance: https://react.dev/link/new-jsx-transform")), hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key), config) hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (i[propName] = config[propName]);
			var childrenLength = arguments.length - 2;
			if (1 === childrenLength) i.children = children;
			else if (1 < childrenLength) {
				for (var childArray = Array(childrenLength), _i = 0; _i < childrenLength; _i++) childArray[_i] = arguments[_i + 2];
				Object.freeze && Object.freeze(childArray);
				i.children = childArray;
			}
			if (type && type.defaultProps) for (propName in childrenLength = type.defaultProps, childrenLength) void 0 === i[propName] && (i[propName] = childrenLength[propName]);
			key && defineKeyPropWarningGetter(i, "function" === typeof type ? type.displayName || type.name || "Unknown" : type);
			(propName = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++) ? (childArray = Error.stackTraceLimit, Error.stackTraceLimit = 10, childrenLength = Error("react-stack-top-frame"), Error.stackTraceLimit = childArray) : childrenLength = unknownOwnerDebugStack;
			return ReactElement(type, key, i, getOwner(), childrenLength, propName ? createTask(getTaskName(type)) : unknownOwnerDebugTask);
		};
		exports.createRef = function() {
			var refObject = { current: null };
			Object.seal(refObject);
			return refObject;
		};
		exports.forwardRef = function(render) {
			null != render && render.$$typeof === REACT_MEMO_TYPE ? console.error("forwardRef requires a render function but received a `memo` component. Instead of forwardRef(memo(...)), use memo(forwardRef(...)).") : "function" !== typeof render ? console.error("forwardRef requires a render function but was given %s.", null === render ? "null" : typeof render) : 0 !== render.length && 2 !== render.length && console.error("forwardRef render functions accept exactly two parameters: props and ref. %s", 1 === render.length ? "Did you forget to use the ref parameter?" : "Any additional parameter will be undefined.");
			null != render && null != render.defaultProps && console.error("forwardRef render functions do not support defaultProps. Did you accidentally pass a React component?");
			var elementType = {
				$$typeof: REACT_FORWARD_REF_TYPE,
				render
			}, ownName;
			Object.defineProperty(elementType, "displayName", {
				enumerable: !1,
				configurable: !0,
				get: function() {
					return ownName;
				},
				set: function(name) {
					ownName = name;
					render.name || render.displayName || (Object.defineProperty(render, "name", { value: name }), render.displayName = name);
				}
			});
			return elementType;
		};
		exports.isValidElement = isValidElement;
		exports.lazy = function(ctor) {
			ctor = {
				_status: -1,
				_result: ctor
			};
			var lazyType = {
				$$typeof: REACT_LAZY_TYPE,
				_payload: ctor,
				_init: lazyInitializer
			}, ioInfo = {
				name: "lazy",
				start: -1,
				end: -1,
				value: null,
				owner: null,
				debugStack: Error("react-stack-top-frame"),
				debugTask: console.createTask ? console.createTask("lazy()") : null
			};
			ctor._ioInfo = ioInfo;
			lazyType._debugInfo = [{ awaited: ioInfo }];
			return lazyType;
		};
		exports.memo = function(type, compare) {
			type ?? console.error("memo: The first argument must be a component. Instead received: %s", null === type ? "null" : typeof type);
			compare = {
				$$typeof: REACT_MEMO_TYPE,
				type,
				compare: void 0 === compare ? null : compare
			};
			var ownName;
			Object.defineProperty(compare, "displayName", {
				enumerable: !1,
				configurable: !0,
				get: function() {
					return ownName;
				},
				set: function(name) {
					ownName = name;
					type.name || type.displayName || (Object.defineProperty(type, "name", { value: name }), type.displayName = name);
				}
			});
			return compare;
		};
		exports.startTransition = startTransition;
		exports.unstable_useCacheRefresh = function() {
			return resolveDispatcher().useCacheRefresh();
		};
		exports.use = function(usable) {
			return resolveDispatcher().use(usable);
		};
		exports.useActionState = function(action, initialState, permalink) {
			return resolveDispatcher().useActionState(action, initialState, permalink);
		};
		exports.useCallback = function(callback, deps) {
			return resolveDispatcher().useCallback(callback, deps);
		};
		exports.useContext = function(Context) {
			var dispatcher = resolveDispatcher();
			Context.$$typeof === REACT_CONSUMER_TYPE && console.error("Calling useContext(Context.Consumer) is not supported and will cause bugs. Did you mean to call useContext(Context) instead?");
			return dispatcher.useContext(Context);
		};
		exports.useDebugValue = function(value, formatterFn) {
			return resolveDispatcher().useDebugValue(value, formatterFn);
		};
		exports.useDeferredValue = function(value, initialValue) {
			return resolveDispatcher().useDeferredValue(value, initialValue);
		};
		exports.useEffect = function(create, deps) {
			create ?? console.warn("React Hook useEffect requires an effect callback. Did you forget to pass a callback to the hook?");
			return resolveDispatcher().useEffect(create, deps);
		};
		exports.useEffectEvent = function(callback) {
			return resolveDispatcher().useEffectEvent(callback);
		};
		exports.useId = function() {
			return resolveDispatcher().useId();
		};
		exports.useImperativeHandle = function(ref, create, deps) {
			return resolveDispatcher().useImperativeHandle(ref, create, deps);
		};
		exports.useInsertionEffect = function(create, deps) {
			create ?? console.warn("React Hook useInsertionEffect requires an effect callback. Did you forget to pass a callback to the hook?");
			return resolveDispatcher().useInsertionEffect(create, deps);
		};
		exports.useLayoutEffect = function(create, deps) {
			create ?? console.warn("React Hook useLayoutEffect requires an effect callback. Did you forget to pass a callback to the hook?");
			return resolveDispatcher().useLayoutEffect(create, deps);
		};
		exports.useMemo = function(create, deps) {
			return resolveDispatcher().useMemo(create, deps);
		};
		exports.useOptimistic = function(passthrough, reducer) {
			return resolveDispatcher().useOptimistic(passthrough, reducer);
		};
		exports.useReducer = function(reducer, initialArg, init) {
			return resolveDispatcher().useReducer(reducer, initialArg, init);
		};
		exports.useRef = function(initialValue) {
			return resolveDispatcher().useRef(initialValue);
		};
		exports.useState = function(initialState) {
			return resolveDispatcher().useState(initialState);
		};
		exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
			return resolveDispatcher().useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
		};
		exports.useTransition = function() {
			return resolveDispatcher().useTransition();
		};
		exports.version = "19.3.1";
		"undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error());
	})();
}));
(/* @__PURE__ */ __commonJSMin(((exports, module) => {
	if (process.env.NODE_ENV === "production") module.exports = require_react_production();
	else module.exports = require_react_development();
})))();
function createStore(initial) {
	let state = initial;
	const subs = /* @__PURE__ */ new Set();
	return {
		get: () => state,
		set(next) {
			const v = typeof next === "function" ? next(state) : next;
			if (Object.is(v, state)) return;
			state = v;
			subs.forEach((f) => f());
		},
		subscribe(fn) {
			subs.add(fn);
			return () => {
				subs.delete(fn);
			};
		}
	};
}
// src/story/bootguard.ts
const K = "mdd-bootguard";
const Q = typeof location !== "undefined" ? new URLSearchParams(location.search) : new URLSearchParams();
const TEST = [
	"lab",
	"vitrine",
	"bench",
	"admin",
	"ir"
].some((k) => Q.has(k)) || Q.get("seguro") === "0";
let fails = 0;
if (!TEST) try {
	const j = JSON.parse(localStorage.getItem(K) ?? "null");
	if (j && typeof j.t === "number" && Date.now() - j.t < 18e5) fails = (j.n ?? 0) + 1;
	localStorage.setItem(K, JSON.stringify({
		n: fails,
		t: Date.now()
	}));
} catch {}
let done = TEST;
const bootGuard = {
	safe: Q.get("seguro") === "1" || fails >= 1,
	fails,
	ok() {
		if (done) return;
		done = true;
		try {
			localStorage.removeItem(K);
		} catch {}
	}
};
function guessLang() {
	const l = (typeof navigator !== "undefined" ? navigator.language || "pt" : "pt").toLowerCase();
	if (l.startsWith("pt")) return "pt";
	if (l.startsWith("es")) return "es";
	return "en";
}
// src/story/config.ts
const KEY = "mdd-config-v1";
const DEFAULT_KEYS = {
	frente: "w",
	tras: "s",
	esquerda: "a",
	direita: "d",
	correr: "shift",
	agir: "e",
	posicionar: "g",
	diario: "j",
	reiniciar: "r"
};
const COARSE_DEV = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
const DEFAULT_CONFIG = {
	volMaster: 8,
	volMusic: 6,
	volSfx: 8,
	quality: COARSE_DEV ? "media" : "alta",
	shadows: COARSE_DEV ? "baixas" : "altas",
	pixel: "medio",
	brightness: 0,
	fov: 95,
	fpsCap: 0,
	fullscreen: true,
	mouseSens: 5,
	touchSens: 5,
	invertY: false,
	vibration: true,
	padSens: 5,
	padInvertY: false,
	padVibration: true,
	keys: { ...DEFAULT_KEYS },
	uiSize: 100,
	textSpeed: "normal",
	reduceFlash: false,
	reduceMotion: false,
	highContrast: false,
	crosshair: true,
	glyphNotes: false,
	lang: guessLang(),
	langChosen: false,
	errReports: true,
	imageAuto: 1
};
function load() {
	try {
		const raw = localStorage.getItem(KEY);
		if (raw) {
			const j = JSON.parse(raw);
			if (!j.shadows && j.quality === "baixa") j.shadows = "desligadas";
			if (!j.shadows && j.quality === "media") j.shadows = "medias";
			if (COARSE_DEV && j.imageAuto !== 1) {
				if ((j.quality ?? "alta") === "alta" && (j.shadows ?? "medias") === "medias") {
					j.quality = "media";
					j.shadows = "baixas";
				}
				j.imageAuto = 1;
				try {
					localStorage.setItem(KEY, JSON.stringify({ ...j }));
				} catch {}
			}
			return {
				...DEFAULT_CONFIG,
				...j,
				keys: {
					...DEFAULT_KEYS,
					...j.keys ?? {}
				}
			};
		}
		const a = Number(localStorage.getItem("mdd-audio"));
		if (a === 1) return {
			...DEFAULT_CONFIG,
			volMusic: 0
		};
		if (a === 2) return {
			...DEFAULT_CONFIG,
			volMaster: 0
		};
	} catch {}
	return {
		...DEFAULT_CONFIG,
		keys: { ...DEFAULT_KEYS }
	};
}
const firstConfig = (c) => bootGuard.safe ? {
	...c,
	quality: "baixa",
	shadows: "desligadas"
} : c;
const configStore = createStore(firstConfig(load()));
const BENCH = typeof location !== "undefined" && new URLSearchParams(location.search).has("bench");
configStore.subscribe(() => {
	if (BENCH || bootGuard.safe) return;
	try {
		localStorage.setItem(KEY, JSON.stringify(configStore.get()));
	} catch {}
});
// src/story/c6contador.ts
const HISTORIA4_PAREDE = {
	livro: [
		"ele",
		"pegar",
		"livro",
		"boato"
	],
	casa: [
		"alguem",
		"acender",
		"casa",
		"boato"
	],
	pergunta: [
		"alguem",
		"acender",
		"casa",
		"perg"
	],
	voce: [
		"voce",
		"acender",
		"casa",
		"boato"
	],
	fim: [
		"voce",
		"acender",
		"casa",
		"conf"
	]
};
const LEX = Object.fromEntries([
	{
		"id": "n0",
		"pt": "zero",
		"en": "zero",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [],
			"ring": [4],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "n1",
		"pt": "um",
		"en": "one",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [4],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "n2",
		"pt": "dois",
		"en": "two",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [0, 8],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "n3",
		"pt": "três",
		"en": "three",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				4,
				8
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "n4",
		"pt": "quatro",
		"en": "four",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "n5",
		"pt": "cinco",
		"en": "five",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				4,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "todos",
		"pt": "todos",
		"en": "all",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				1,
				2,
				3,
				4,
				5,
				6,
				7,
				8
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "mais",
		"pt": "mais",
		"en": "more",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				4,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "menos",
		"pt": "menos",
		"en": "less",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				3,
				4,
				5
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "conf",
		"pt": "confirmado",
		"en": "confirmed",
		"fam": "marca",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				3,
				4,
				5
			],
			"ring": [],
			"big": [4],
			"l": [[3, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "boato",
		"pt": "boato",
		"en": "rumor",
		"fam": "marca",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				5
			],
			"ring": [],
			"big": [1],
			"l": [[3, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "mem",
		"pt": "memória (marca)",
		"en": "was true, no longer",
		"fam": "marca",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				3,
				5,
				7
			],
			"ring": [],
			"big": [7],
			"l": [[3, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "perg",
		"pt": "pergunta",
		"en": "question",
		"fam": "marca",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				3,
				5
			],
			"ring": [],
			"big": [0, 2],
			"l": [[3, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "agente",
		"pt": "-dor (quem faz)",
		"en": "doer",
		"fam": "mod",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "",
			"s": 1,
			"p": [1],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "resultado",
		"pt": "-do (o que foi feito)",
		"en": "done to",
		"fam": "mod",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "",
			"s": 1,
			"p": [6, 8],
			"ring": [],
			"big": [],
			"l": [[6, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "oposto",
		"pt": "o contrário",
		"en": "opposite",
		"fam": "mod",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "",
			"s": 1,
			"p": [0, 3],
			"ring": [],
			"big": [],
			"l": [[0, 3]]
		},
		"uso": "puzzle"
	},
	{
		"id": "muitos",
		"pt": "muitos",
		"en": "many",
		"fam": "mod",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 1,
			"p": [2, 5],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "lugar",
		"pt": "lugar de",
		"en": "place of",
		"fam": "mod",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "",
			"s": 1,
			"p": [
				5,
				7,
				8
			],
			"ring": [],
			"big": [],
			"l": [[5, 8], [7, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "acender",
		"pt": "acender",
		"en": "ignite",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 6],
				[1, 8],
				[6, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "igual",
		"pt": "igual / pesar",
		"en": "equal / weigh",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[0, 2], [6, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "denovo",
		"pt": "de novo",
		"en": "again",
		"fam": "verbo",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 2],
				[2, 6],
				[6, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "trocar",
		"pt": "em vez de",
		"en": "instead of",
		"fam": "verbo",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[0, 8], [2, 6]]
		},
		"uso": "puzzle"
	},
	{
		"id": "seguir",
		"pt": "então / seguir",
		"en": "then / follow",
		"fam": "verbo",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 5],
				[3, 5],
				[5, 7]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "atravessar",
		"pt": "atravessar / não",
		"en": "cross / not",
		"fam": "verbo",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				2,
				6,
				7
			],
			"ring": [],
			"big": [],
			"l": [[1, 7], [2, 6]]
		},
		"uso": "puzzle"
	},
	{
		"id": "ver",
		"pt": "ver",
		"en": "see",
		"fam": "verbo",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				4,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 3],
				[1, 5],
				[3, 7],
				[5, 7]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "dizer",
		"pt": "dizer",
		"en": "say",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				2,
				4,
				5,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[2, 4],
				[4, 5],
				[4, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "escrever",
		"pt": "escrever",
		"en": "write",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				2,
				3,
				6
			],
			"ring": [],
			"big": [],
			"l": [[2, 6]]
		},
		"uso": "puzzle"
	},
	{
		"id": "ir",
		"pt": "ir",
		"en": "go",
		"fam": "verbo",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 3],
				[1, 5],
				[1, 7]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "vir",
		"pt": "vir",
		"en": "come",
		"fam": "verbo",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 7],
				[3, 7],
				[5, 7]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "pegar",
		"pt": "pegar",
		"en": "take",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				7
			],
			"ring": [],
			"big": [],
			"l": [[0, 7], [2, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "colocar",
		"pt": "colocar",
		"en": "place",
		"fam": "verbo",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				3,
				4,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [[3, 5], [4, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "abrir",
		"pt": "abrir",
		"en": "open",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[0, 6], [2, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "fechar",
		"pt": "fechar",
		"en": "close",
		"fam": "verbo",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				2,
				7,
				8
			],
			"ring": [],
			"big": [],
			"l": [[1, 7], [2, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "quebrar",
		"pt": "quebrar",
		"en": "break",
		"fam": "verbo",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				4,
				5,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 4],
				[4, 5],
				[5, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "prender",
		"pt": "prender",
		"en": "bind",
		"fam": "verbo",
		"cap": 7,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				6,
				7
			],
			"ring": [],
			"big": [],
			"l": [[1, 7], [6, 7]]
		},
		"uso": "historia"
	},
	{
		"id": "dar",
		"pt": "dar",
		"en": "give",
		"fam": "verbo",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				3,
				5,
				8
			],
			"ring": [],
			"big": [],
			"l": [[3, 5], [5, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "contar",
		"pt": "contar",
		"en": "count",
		"fam": "verbo",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				1,
				5,
				6,
				7
			],
			"ring": [],
			"big": [],
			"l": [[0, 6], [1, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "julgar",
		"pt": "julgar",
		"en": "judge",
		"fam": "verbo",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [[1, 7], [3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "querer",
		"pt": "querer",
		"en": "want",
		"fam": "verbo",
		"cap": 7,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				4,
				5,
				6
			],
			"ring": [],
			"big": [],
			"l": [[4, 5], [4, 6]]
		},
		"uso": "historia"
	},
	{
		"id": "ler",
		"pt": "ler",
		"en": "read",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"c": ["escrever", "oposto"],
		"uso": "puzzle"
	},
	{
		"id": "saber",
		"pt": "saber",
		"en": "know",
		"fam": "verbo",
		"cap": 3,
		"lote": 1,
		"c": ["ver", "conf"],
		"uso": "historia"
	},
	{
		"id": "lembrar",
		"pt": "lembrar",
		"en": "remember",
		"fam": "verbo",
		"cap": 5,
		"lote": 1,
		"c": ["ver", "mem"],
		"uso": "historia"
	},
	{
		"id": "esquecer",
		"pt": "esquecer",
		"en": "forget",
		"fam": "verbo",
		"cap": 5,
		"lote": 1,
		"c": ["lembrar", "oposto"],
		"uso": "historia"
	},
	{
		"id": "mentir",
		"pt": "mentir",
		"en": "lie",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"c": ["dizer", "boato"],
		"uso": "historia"
	},
	{
		"id": "escolher",
		"pt": "escolher",
		"en": "choose",
		"fam": "verbo",
		"cap": 4,
		"lote": 1,
		"c": ["pegar", "trocar"],
		"uso": "puzzle"
	},
	{
		"id": "libertar",
		"pt": "libertar",
		"en": "free",
		"fam": "verbo",
		"cap": 7,
		"lote": 1,
		"c": ["prender", "oposto"],
		"uso": "historia"
	},
	{
		"id": "absolver",
		"pt": "absolver",
		"en": "absolve",
		"fam": "verbo",
		"cap": 7,
		"lote": 1,
		"c": ["julgar", "oposto"],
		"uso": "historia"
	},
	{
		"id": "condenar",
		"pt": "condenar",
		"en": "condemn",
		"fam": "verbo",
		"cap": 7,
		"lote": 1,
		"c": ["julgar", "prender"],
		"uso": "historia"
	},
	{
		"id": "brasa",
		"pt": "braseiro",
		"en": "brazier",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [[3, 7], [5, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "porta",
		"pt": "porta",
		"en": "door",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				1,
				3,
				5,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 3],
				[1, 5],
				[3, 6],
				[5, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "chao",
		"pt": "chão",
		"en": "floor",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [6, 8],
			"ring": [],
			"big": [],
			"l": [[6, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "placa",
		"pt": "placa",
		"en": "plate",
		"fam": "coisa",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				4,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[6, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "dado",
		"pt": "dado",
		"en": "die",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				2,
				4,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "giz",
		"pt": "giz",
		"en": "chalk",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [2, 6],
			"ring": [],
			"big": [],
			"l": [[2, 6]]
		},
		"uso": "puzzle"
	},
	{
		"id": "parede",
		"pt": "parede",
		"en": "wall",
		"fam": "coisa",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [1, 7],
			"ring": [],
			"big": [],
			"l": [[1, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "pedra",
		"pt": "pedra",
		"en": "stone",
		"fam": "coisa",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "fogo",
		"pt": "fogo",
		"en": "fire",
		"fam": "coisa",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				1,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 6],
				[1, 8],
				[6, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "luz",
		"pt": "luz",
		"en": "light",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [4],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "livro",
		"pt": "livro",
		"en": "book",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				1,
				2,
				6,
				7,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 6],
				[1, 7],
				[2, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "mesa",
		"pt": "mesa",
		"en": "table",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 2],
				[0, 6],
				[2, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "espelho",
		"pt": "espelho",
		"en": "mirror",
		"fam": "coisa",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				1,
				2,
				7
			],
			"ring": [],
			"big": [],
			"l": [[1, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "chave",
		"pt": "chave",
		"en": "key",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				4,
				7,
				8
			],
			"ring": [1],
			"big": [],
			"l": [
				[1, 4],
				[4, 7],
				[7, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "altar",
		"pt": "altar",
		"en": "altar",
		"fam": "coisa",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				3,
				4,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [[3, 5], [4, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "agua",
		"pt": "água",
		"en": "water",
		"fam": "coisa",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				2,
				3,
				4,
				5
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 3],
				[0, 4],
				[2, 4],
				[2, 5]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "poco",
		"pt": "poço",
		"en": "well",
		"fam": "coisa",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [4],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "caminho",
		"pt": "caminho",
		"en": "path",
		"fam": "coisa",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				1,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[1, 6], [1, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "trilho",
		"pt": "trilho",
		"en": "rail",
		"fam": "coisa",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				2,
				3,
				5,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 6],
				[2, 8],
				[3, 5]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "ponte",
		"pt": "ponte",
		"en": "bridge",
		"fam": "coisa",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				3,
				5,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[3, 5],
				[3, 6],
				[5, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "sala",
		"pt": "sala",
		"en": "room",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 2],
				[0, 6],
				[2, 8],
				[6, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "sino",
		"pt": "sino",
		"en": "bell",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				1,
				4,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 4],
				[4, 6],
				[4, 8],
				[6, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "voce",
		"pt": "você",
		"en": "you",
		"fam": "ser",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "U",
			"s": 0,
			"p": [4],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "alguem",
		"pt": "alguém",
		"en": "someone",
		"fam": "ser",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "U",
			"s": 0,
			"p": [1],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "contaveis",
		"pt": "os Contáveis",
		"en": "the Countables",
		"fam": "ser",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "U",
			"s": 0,
			"p": [
				3,
				4,
				5
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "eco",
		"pt": "eco",
		"en": "echo",
		"fam": "ser",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "U",
			"s": 0,
			"p": [],
			"ring": [4],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "escrivao",
		"pt": "o Escrivão",
		"en": "the Scribe",
		"fam": "ser",
		"cap": 1,
		"lote": 1,
		"c": ["escrever", "agente"],
		"uso": "historia"
	},
	{
		"id": "juiz",
		"pt": "juiz",
		"en": "judge",
		"fam": "ser",
		"cap": 7,
		"lote": 1,
		"c": ["julgar", "agente"],
		"uso": "historia"
	},
	{
		"id": "condenado",
		"pt": "condenado",
		"en": "condemned",
		"fam": "ser",
		"cap": 6,
		"lote": 1,
		"c": ["condenar", "resultado"],
		"uso": "historia"
	},
	{
		"id": "boatodado",
		"pt": "o Boato (o dado)",
		"en": "the Rumor (the die)",
		"fam": "ser",
		"cap": 1,
		"lote": 1,
		"c": ["dado", "boato"],
		"uso": "puzzle"
	},
	{
		"id": "ninguem",
		"pt": "ninguém",
		"en": "no one",
		"fam": "ser",
		"cap": 3,
		"lote": 1,
		"c": ["alguem", "n0"],
		"uso": "historia"
	},
	{
		"id": "verdade",
		"pt": "verdade",
		"en": "truth",
		"fam": "conceito",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				3,
				4,
				5
			],
			"ring": [],
			"big": [4],
			"l": [[3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "mentira",
		"pt": "mentira",
		"en": "falsehood",
		"fam": "conceito",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				1,
				3,
				5
			],
			"ring": [],
			"big": [1],
			"l": [[3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "duvida",
		"pt": "dúvida",
		"en": "doubt",
		"fam": "conceito",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				2,
				3,
				5
			],
			"ring": [],
			"big": [0, 2],
			"l": [[3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "memoria",
		"pt": "memória",
		"en": "memory",
		"fam": "conceito",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				3,
				5,
				7
			],
			"ring": [],
			"big": [7],
			"l": [[3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "acaso",
		"pt": "acaso",
		"en": "chance",
		"fam": "conceito",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "ordem",
		"pt": "ordem",
		"en": "order",
		"fam": "conceito",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				1,
				2
			],
			"ring": [],
			"big": [],
			"l": [[0, 2]]
		},
		"uso": "puzzle"
	},
	{
		"id": "escolha",
		"pt": "escolha",
		"en": "choice",
		"fam": "conceito",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				2,
				7
			],
			"ring": [],
			"big": [],
			"l": [[0, 7], [2, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "tempo",
		"pt": "tempo",
		"en": "time",
		"fam": "conceito",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 2],
				[0, 8],
				[2, 6],
				[6, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "nome",
		"pt": "nome",
		"en": "name",
		"fam": "conceito",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				3,
				4,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "crime",
		"pt": "crime",
		"en": "crime",
		"fam": "conceito",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				4,
				8
			],
			"ring": [],
			"big": [],
			"l": [[0, 4], [4, 8]]
		},
		"uso": "historia"
	},
	{
		"id": "sentenca",
		"pt": "sentença",
		"en": "sentence",
		"fam": "conceito",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				2,
				3,
				5,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 2],
				[3, 5],
				[6, 8]
			]
		},
		"uso": "historia"
	},
	{
		"id": "pena",
		"pt": "pena",
		"en": "penalty",
		"fam": "conceito",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[0, 6], [6, 8]]
		},
		"uso": "historia"
	},
	{
		"id": "medo",
		"pt": "medo",
		"en": "fear",
		"fam": "conceito",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "liberdade",
		"pt": "liberdade",
		"en": "freedom",
		"fam": "conceito",
		"cap": 7,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				1,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[1, 6], [1, 8]]
		},
		"uso": "historia"
	},
	{
		"id": "vida",
		"pt": "vida",
		"en": "life",
		"fam": "conceito",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				3,
				4,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[3, 4],
				[4, 5],
				[4, 7]
			]
		},
		"uso": "historia"
	},
	{
		"id": "morte",
		"pt": "morte",
		"en": "death",
		"fam": "conceito",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [[1, 7], [3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "lei",
		"pt": "lei",
		"en": "law",
		"fam": "conceito",
		"cap": 7,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				2,
				3,
				5,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[0, 6], [2, 8]]
		},
		"uso": "historia"
	},
	{
		"id": "culpa",
		"pt": "culpa",
		"en": "guilt",
		"fam": "conceito",
		"cap": 7,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				4,
				6,
				7,
				8
			],
			"ring": [],
			"big": [],
			"l": [[4, 7], [6, 8]]
		},
		"uso": "historia"
	},
	{
		"id": "se",
		"pt": "se",
		"en": "if",
		"fam": "ligacao",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "R",
			"s": 0,
			"p": [4],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "e",
		"pt": "e",
		"en": "and",
		"fam": "ligacao",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "R",
			"s": 0,
			"p": [3, 5],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "com",
		"pt": "com",
		"en": "with",
		"fam": "ligacao",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "R",
			"s": 0,
			"p": [3, 5],
			"ring": [],
			"big": [],
			"l": [[3, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "ou",
		"pt": "ou",
		"en": "or",
		"fam": "ligacao",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "R",
			"s": 0,
			"p": [1, 7],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "porque",
		"pt": "porque",
		"en": "because",
		"fam": "ligacao",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "R",
			"s": 0,
			"p": [
				3,
				4,
				5
			],
			"ring": [],
			"big": [],
			"l": [[3, 4]]
		},
		"uso": "historia"
	},
	{
		"id": "para",
		"pt": "para",
		"en": "toward",
		"fam": "ligacao",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "R",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 5],
				[3, 5],
				[5, 7]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "sem",
		"pt": "sem",
		"en": "without",
		"fam": "ligacao",
		"cap": 6,
		"lote": 1,
		"c": ["atravessar", "com"],
		"uso": "puzzle"
	},
	{
		"id": "agora",
		"pt": "agora",
		"en": "now",
		"fam": "posicao",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [4],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "antes",
		"pt": "antes",
		"en": "before",
		"fam": "posicao",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [3],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "depois",
		"pt": "depois",
		"en": "after",
		"fam": "posicao",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [5],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "sempre",
		"pt": "sempre",
		"en": "always",
		"fam": "posicao",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [3, 5],
			"ring": [],
			"big": [],
			"l": [[3, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "acima",
		"pt": "acima",
		"en": "above",
		"fam": "posicao",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [1],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "abaixo",
		"pt": "abaixo",
		"en": "below",
		"fam": "posicao",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [7],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "dentro",
		"pt": "dentro",
		"en": "inside",
		"fam": "posicao",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [],
			"ring": [4],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "perto",
		"pt": "perto",
		"en": "near",
		"fam": "posicao",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [3, 4],
			"ring": [],
			"big": [],
			"l": [[3, 4]]
		},
		"uso": "puzzle"
	},
	{
		"id": "longe",
		"pt": "longe",
		"en": "far",
		"fam": "posicao",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [3, 5],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "nunca",
		"pt": "nunca",
		"en": "never",
		"fam": "posicao",
		"cap": 3,
		"lote": 1,
		"c": ["atravessar", "sempre"],
		"uso": "puzzle"
	},
	{
		"id": "fora",
		"pt": "fora",
		"en": "outside",
		"fam": "posicao",
		"cap": 6,
		"lote": 1,
		"c": ["atravessar", "dentro"],
		"uso": "puzzle"
	},
	{
		"id": "eu",
		"pt": "eu",
		"en": "I",
		"fam": "ser",
		"cap": 2,
		"lote": 2,
		"g": {
			"F": "U",
			"s": 0,
			"p": [7],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "ele",
		"pt": "ele / ela",
		"en": "he / she",
		"fam": "ser",
		"cap": 3,
		"lote": 2,
		"g": {
			"F": "U",
			"s": 0,
			"p": [5],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "nos",
		"pt": "nós",
		"en": "we",
		"fam": "ser",
		"cap": 3,
		"lote": 2,
		"g": {
			"F": "U",
			"s": 0,
			"p": [4, 7],
			"ring": [],
			"big": [],
			"l": [[4, 7]]
		},
		"uso": "historia"
	},
	{
		"id": "amigo",
		"pt": "amigo",
		"en": "friend",
		"fam": "ser",
		"cap": 4,
		"lote": 2,
		"g": {
			"F": "U",
			"s": 0,
			"p": [3, 5],
			"ring": [],
			"big": [],
			"l": [[3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "coisa",
		"pt": "coisa",
		"en": "thing",
		"fam": "coisa",
		"cap": 2,
		"lote": 2,
		"g": {
			"F": "full",
			"s": 0,
			"p": [4],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "mundo",
		"pt": "mundo",
		"en": "world",
		"fam": "coisa",
		"cap": 5,
		"lote": 2,
		"c": ["todos", "coisa"],
		"uso": "historia"
	},
	{
		"id": "casa",
		"pt": "casa",
		"en": "house",
		"fam": "coisa",
		"cap": 1,
		"lote": 2,
		"c": ["sala", "muitos"],
		"uso": "historia"
	},
	{
		"id": "palavra",
		"pt": "palavra",
		"en": "word",
		"fam": "coisa",
		"cap": 3,
		"lote": 2,
		"c": ["dizer", "resultado"],
		"uso": "historia"
	},
	{
		"id": "quem",
		"pt": "quem",
		"en": "who",
		"fam": "ser",
		"cap": 3,
		"lote": 2,
		"c": ["alguem", "perg"],
		"uso": "historia"
	},
	{
		"id": "oque",
		"pt": "o quê",
		"en": "what",
		"fam": "coisa",
		"cap": 3,
		"lote": 2,
		"c": ["coisa", "perg"],
		"uso": "historia"
	},
	{
		"id": "onde",
		"pt": "onde",
		"en": "where",
		"fam": "posicao",
		"cap": 3,
		"lote": 2,
		"c": ["lugar", "perg"],
		"uso": "historia"
	},
	{
		"id": "porquep",
		"pt": "por quê",
		"en": "why",
		"fam": "ligacao",
		"cap": 3,
		"lote": 2,
		"c": ["porque", "perg"],
		"uso": "historia"
	},
	{
		"id": "quando",
		"pt": "quando",
		"en": "when",
		"fam": "posicao",
		"cap": 3,
		"lote": 2,
		"c": ["tempo", "perg"],
		"uso": "historia"
	},
	{
		"id": "primeiro",
		"pt": "primeiro",
		"en": "first",
		"fam": "qualidade",
		"cap": 2,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [1],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "ultimo",
		"pt": "último",
		"en": "last",
		"fam": "qualidade",
		"cap": 7,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [7],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "grande",
		"pt": "grande",
		"en": "big",
		"fam": "qualidade",
		"cap": 1,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "pequeno",
		"pt": "pequeno",
		"en": "small",
		"fam": "qualidade",
		"cap": 1,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [4],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "novo",
		"pt": "novo",
		"en": "new",
		"fam": "qualidade",
		"cap": 3,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [1, 4],
			"ring": [],
			"big": [],
			"l": [[1, 4]]
		},
		"uso": "historia"
	},
	{
		"id": "velho",
		"pt": "velho",
		"en": "old",
		"fam": "qualidade",
		"cap": 3,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [4, 7],
			"ring": [],
			"big": [],
			"l": [[4, 7]]
		},
		"uso": "historia"
	},
	{
		"id": "bom",
		"pt": "bom",
		"en": "good",
		"fam": "qualidade",
		"cap": 4,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [
				2,
				3,
				7
			],
			"ring": [],
			"big": [],
			"l": [[2, 7], [3, 7]]
		},
		"uso": "historia"
	},
	{
		"id": "mau",
		"pt": "mau",
		"en": "bad",
		"fam": "qualidade",
		"cap": 4,
		"lote": 2,
		"c": ["bom", "oposto"],
		"uso": "historia"
	},
	{
		"id": "outro",
		"pt": "outro",
		"en": "other",
		"fam": "qualidade",
		"cap": 4,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [3, 5],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "vazio",
		"pt": "vazio",
		"en": "empty",
		"fam": "qualidade",
		"cap": 2,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [],
			"ring": [4],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "fazer",
		"pt": "fazer",
		"en": "do / make",
		"fam": "verbo",
		"cap": 2,
		"lote": 2,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				4,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 4],
				[2, 4],
				[4, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "ter",
		"pt": "ter",
		"en": "have",
		"fam": "verbo",
		"cap": 4,
		"lote": 2,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				4,
				6
			],
			"ring": [],
			"big": [],
			"l": [[0, 4], [4, 6]]
		},
		"uso": "historia"
	},
	{
		"id": "poder",
		"pt": "poder",
		"en": "can",
		"fam": "verbo",
		"cap": 4,
		"lote": 2,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				2,
				4,
				8
			],
			"ring": [],
			"big": [],
			"l": [[2, 4], [4, 8]]
		},
		"uso": "historia"
	},
	{
		"id": "cair",
		"pt": "cair",
		"en": "fall",
		"fam": "verbo",
		"cap": 5,
		"lote": 2,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				2,
				5,
				7,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[2, 5],
				[5, 8],
				[7, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "voltar",
		"pt": "voltar",
		"en": "return",
		"fam": "verbo",
		"cap": 5,
		"lote": 2,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 3],
				[3, 5],
				[3, 7]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "ficar",
		"pt": "ficar",
		"en": "stay",
		"fam": "verbo",
		"cap": 3,
		"lote": 2,
		"g": {
			"F": "",
			"s": 0,
			"p": [3, 5],
			"ring": [4],
			"big": [],
			"l": [[3, 4], [4, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "dever",
		"pt": "dever",
		"en": "must",
		"fam": "verbo",
		"cap": 7,
		"lote": 2,
		"c": ["seguir", "lei"],
		"uso": "historia"
	},
	{
		"id": "ajudar",
		"pt": "ajudar",
		"en": "help",
		"fam": "verbo",
		"cap": 4,
		"lote": 2,
		"c": ["dar", "com"],
		"uso": "historia"
	},
	{
		"id": "esperar",
		"pt": "esperar",
		"en": "wait",
		"fam": "verbo",
		"cap": 2,
		"lote": 2,
		"c": ["ficar", "depois"],
		"uso": "historia"
	},
	{
		"id": "viver",
		"pt": "viver",
		"en": "live",
		"fam": "verbo",
		"cap": 6,
		"lote": 2,
		"c": ["igual", "vida"],
		"uso": "historia"
	},
	{
		"id": "morrer",
		"pt": "morrer",
		"en": "die",
		"fam": "verbo",
		"cap": 6,
		"lote": 2,
		"c": ["igual", "morte"],
		"uso": "historia"
	},
	{
		"id": "pensar",
		"pt": "pensar",
		"en": "think",
		"fam": "verbo",
		"cap": 3,
		"lote": 2,
		"c": ["dizer", "dentro"],
		"uso": "historia"
	},
	{
		"id": "sentir",
		"pt": "sentir",
		"en": "feel",
		"fam": "verbo",
		"cap": 4,
		"lote": 2,
		"c": ["pegar", "dentro"],
		"uso": "historia"
	},
	{
		"id": "lancar",
		"pt": "lançar",
		"en": "throw / cast",
		"fam": "verbo",
		"cap": 3,
		"lote": 2,
		"c": ["ir", "dado"],
		"uso": "historia"
	},
	{
		"id": "pousar",
		"pt": "pousar",
		"en": "land",
		"fam": "verbo",
		"cap": 2,
		"lote": 2,
		"c": ["vir", "chao"],
		"uso": "historia"
	},
	{
		"id": "esperanca",
		"pt": "esperança",
		"en": "hope",
		"fam": "conceito",
		"cap": 6,
		"lote": 2,
		"c": ["querer", "depois"],
		"uso": "historia"
	},
	{
		"id": "tristeza",
		"pt": "tristeza",
		"en": "sadness",
		"fam": "conceito",
		"cap": 6,
		"lote": 2,
		"c": ["vida", "menos"],
		"uso": "historia"
	},
	{
		"id": "alegria",
		"pt": "alegria",
		"en": "joy",
		"fam": "conceito",
		"cap": 6,
		"lote": 2,
		"c": ["vida", "mais"],
		"uso": "historia"
	},
	{
		"id": "saudade",
		"pt": "saudade",
		"en": "longing",
		"fam": "conceito",
		"cap": 6,
		"lote": 2,
		"c": ["memoria", "querer"],
		"uso": "historia"
	},
	{
		"id": "raiva",
		"pt": "raiva",
		"en": "anger",
		"fam": "conceito",
		"cap": 6,
		"lote": 2,
		"c": ["fogo", "medo"],
		"uso": "historia"
	},
	{
		"id": "quente",
		"pt": "quente",
		"en": "hot",
		"fam": "qualidade",
		"cap": 2,
		"lote": 3,
		"g": {
			"F": "V",
			"s": 0,
			"p": [
				1,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[1, 6], [1, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "frio",
		"pt": "frio",
		"en": "cold",
		"fam": "qualidade",
		"cap": 2,
		"lote": 3,
		"c": ["quente", "oposto"],
		"uso": "puzzle"
	},
	{
		"id": "forte",
		"pt": "forte",
		"en": "strong",
		"fam": "qualidade",
		"cap": 5,
		"lote": 3,
		"g": {
			"F": "V",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [[1, 7], [3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "fraco",
		"pt": "fraco",
		"en": "weak",
		"fam": "qualidade",
		"cap": 5,
		"lote": 3,
		"c": ["forte", "oposto"],
		"uso": "historia"
	},
	{
		"id": "escuro",
		"pt": "escuro",
		"en": "dark",
		"fam": "qualidade",
		"cap": 1,
		"lote": 3,
		"c": ["luz", "oposto"],
		"uso": "puzzle"
	},
	{
		"id": "som",
		"pt": "som",
		"en": "sound",
		"fam": "conceito",
		"cap": 3,
		"lote": 3,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				2,
				4,
				5,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[2, 4],
				[4, 5],
				[4, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "silencio",
		"pt": "silêncio",
		"en": "silence",
		"fam": "conceito",
		"cap": 3,
		"lote": 3,
		"c": ["som", "oposto"],
		"uso": "historia"
	},
	{
		"id": "dia",
		"pt": "dia",
		"en": "day",
		"fam": "conceito",
		"cap": 3,
		"lote": 3,
		"c": ["luz", "tempo"],
		"uso": "historia"
	},
	{
		"id": "noite",
		"pt": "noite",
		"en": "night",
		"fam": "conceito",
		"cap": 3,
		"lote": 3,
		"c": ["escuro", "tempo"],
		"uso": "historia"
	},
	{
		"id": "segredo",
		"pt": "segredo",
		"en": "secret",
		"fam": "conceito",
		"cap": 4,
		"lote": 3,
		"c": ["palavra", "dentro"],
		"uso": "historia"
	},
	{
		"id": "mestre",
		"pt": "mestre",
		"en": "master",
		"fam": "ser",
		"cap": 4,
		"lote": 3,
		"c": ["saber", "agente"],
		"uso": "historia"
	},
	{
		"id": "pai",
		"pt": "pai",
		"en": "father",
		"fam": "ser",
		"cap": 4,
		"lote": 3,
		"c": ["alguem", "velho"],
		"uso": "historia"
	},
	{
		"id": "filho",
		"pt": "filho",
		"en": "child",
		"fam": "ser",
		"cap": 4,
		"lote": 3,
		"c": ["alguem", "novo"],
		"uso": "historia"
	},
	{
		"id": "achar",
		"pt": "achar",
		"en": "find",
		"fam": "verbo",
		"cap": 3,
		"lote": 3,
		"c": ["ver", "pegar"],
		"uso": "historia"
	},
	{
		"id": "perder",
		"pt": "perder",
		"en": "lose",
		"fam": "verbo",
		"cap": 3,
		"lote": 3,
		"c": ["achar", "oposto"],
		"uso": "historia"
	},
	{
		"id": "ouvir",
		"pt": "ouvir",
		"en": "hear",
		"fam": "verbo",
		"cap": 3,
		"lote": 3,
		"c": ["pegar", "som"],
		"uso": "historia"
	}
].map((w) => [w.id, w]));
function glyphsOf(id) {
	const w = LEX[id];
	if (!w) return [];
	if (w.g) return [w.g];
	return (w.c ?? []).flatMap(glyphsOf);
}
// src/ui/conto/estrelaviva.ts
const TAU = Math.PI * 2;
(() => {
	const r = rnd(4211);
	return Array.from({ length: 110 }, (_, i) => ({
		x: r() * 124,
		y: -9 + Math.pow(r(), 1.15) * 45,
		r: .16 + r() * .2,
		g: i % 9 === 0,
		f: r() * TAU,
		v: .6 + r() * 1.4
	}));
})();
// src/ui/conto/perguntar.ts
const meioTraco = (u) => Math.max(1, Math.round(u * .055));
const raioDe = (g, u, i) => Math.max(1, Math.round(u * (g.big.includes(i) ? .38 : g.s ? .2 : .27)));
const lados = (g, u) => {
	let a = 1e9;
	let b = -1e9;
	const j = (x, r) => {
		a = Math.min(a, x - r);
		b = Math.max(b, x + r);
	};
	if (g.F) for (const l of [-1, 1]) j(l * Math.round(u * 1.65), meioTraco(u));
	for (const i of g.p) j((i % 3 - 1) * u, raioDe(g, u, i));
	for (const l of g.l) for (const i of l) j((i % 3 - 1) * u, meioTraco(u));
	return [a, b];
};
const defs = (ws) => ws.flatMap((w) => glyphsOf(w).map((g, j) => ({
	g,
	j
})));
const onde = (ws, u) => {
	const x = [];
	let w = 0;
	defs(ws).forEach(({ g, j }, i, t) => {
		if (i) w += u * (j ? .75 : 1.7);
		const [a, b] = i === t.length - 1 ? [-1.27 * u, 1.27 * u] : lados(g, 1e3).map((v) => v / 1e3 * u);
		x.push(w - a);
		w += b - a;
	});
	return {
		x,
		w
	};
};
const P9 = onde(HISTORIA4_PAREDE.voce, 7.3);
47 - P9.x[0], 74 - P9.x[P9.x.length - 1];
// ../../../../../tmp/claude-0/s/744101831698/scratchpad/hist4/dur.ts
for (const [k, w] of Object.entries(HISTORIA4_PAREDE)) {
	const o = onde(w, 1);
	console.log(k, o.w.toFixed(2), o.x.map((v) => v.toFixed(2)).join(" "));
}
export {};
